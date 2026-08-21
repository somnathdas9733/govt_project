import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Sparkles, 
  MapPin, 
  Tag, 
  CheckCircle2, 
  AlertTriangle, 
  Flame, 
  Building2,
  RefreshCw, 
  TrendingUp,
  FileText, 
  Clock, 
  Phone, 
  Mail, 
  MessageSquare, 
  ShieldCheck, 
  ChevronDown,
  Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { firebaseAuth, firestore } from '../firebase';
import { CategoryType, UrgencyLevel, CitizenRequest, AIAnalysisResult, DistrictData } from '../types';
import statesDataJson from '../states-and-districts.json';

interface StateItem {
  state: string;
  districts: string[];
}

const statesData: { states: StateItem[] } = statesDataJson;

interface CitizenPortalProps {
  districts: DistrictData[];
  citizenRequests: CitizenRequest[];
  isFirestoreReady: boolean;
  onNewFeedbackSubmitted: (newRequest: CitizenRequest, targetDistrictId: string) => void;
  onNavigateToDashboard: () => void;
}

// Preset Indian infrastructure test cases in English (India)
const QUICK_SAMPLE_PRESETS = [
  {
    title: '🏥 Healthcare Deficit',
    state: 'West Bengal',
    district: 'Purba Medinipur',
    city: 'Haldia',
    location: 'Ward 4, Near Sutahata Crossing',
    category: 'Healthcare' as CategoryType,
    urgency: 'High' as UrgencyLevel,
    description: 'There is no emergency hospital with trauma care within a 30 km radius. Critical patients and maternity cases must travel over 2 hours during emergencies.',
  },
  {
    title: '🛣️ Broken Highway',
    state: 'West Bengal',
    district: 'Purba Medinipur',
    city: 'Kalyanpur',
    location: 'Main Bypass Linking SH-4',
    category: 'Roads' as CategoryType,
    urgency: 'High' as UrgencyLevel,
    description: 'The main connecting road is full of severe deep potholes and unpaved craters. During the monsoon season, even emergency ambulances are unable to pass.',
  },
  {
    title: '🚰 Contaminated Water',
    state: 'Bihar',
    district: 'Patna',
    city: 'Patna Rural',
    location: 'Ward 7 Panchayat Colony',
    category: 'Water' as CategoryType,
    urgency: 'High' as UrgencyLevel,
    description: 'The drinking water pipeline has burst underground, mixing sewer water into domestic taps. Over 12,000 households are facing waterborne illness risks.',
  },
  {
    title: '⚡ Power Grid Tripping',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Shanti Nagar',
    location: 'Market Bazaar Sector 3',
    category: 'Electricity' as CategoryType,
    urgency: 'Medium' as UrgencyLevel,
    description: 'Severe voltage fluctuations and daily 4-hour unannounced load-shedding are disrupting local trade and damaging household electrical appliances.',
  },
];

// Sample live incoming feed items from Indian districts
const SAMPLE_LIVE_FEEDS: AIAnalysisResult[] = [
  {
    category: 'Healthcare',
    problem: 'Acute shortage of emergency ICU beds and specialized trauma care in Sub-Divisional Hospital',
    location: 'Haldia Central, Purba Medinipur, West Bengal',
    state: 'West Bengal',
    districtName: 'Purba Medinipur',
    city: 'Haldia',
    problemLocation: 'Sub-Divisional Hospital Campus',
    urgency: 'High',
    affected_population: '~900,000 residents across regional blocks',
    recommendation: 'Fast-track administrative sanction of a 150-bed secondary trauma hospital and 4 mobile advanced life support ambulances.',
    translated_text: 'Hospital lacks emergency ICU facilities and trauma ward.',
    detected_language: 'English (India)',
    sentiment: 'Critical',
    confidence: 0.98,
    govt_deadline: 'Site Inspection Within 5 Days • Sanction Clearance In 21 Days',
    time_to_solve: '3 To 5 Weeks',
    govt_reply: 'Health & Family Welfare Directorate has flagged this under National Health Mission Priority Grant.',
  },
  {
    category: 'Roads',
    problem: 'Severe asphalt erosion and waterlogging on State Highway connecting agricultural mandi',
    location: 'Kalyanpur Bypass, Purba Medinipur, West Bengal',
    state: 'West Bengal',
    districtName: 'Purba Medinipur',
    city: 'Kalyanpur',
    problemLocation: 'SH-4 Junction',
    urgency: 'High',
    affected_population: '65,000 farmers and daily commuters',
    recommendation: 'Reconstruct 14 km stretch with heavy-duty bituminous macadam and integrated storm drainage channels.',
    translated_text: 'Road broken causing heavy transport delays and safety risks.',
    detected_language: 'English (India)',
    sentiment: 'Critical',
    confidence: 0.96,
    govt_deadline: 'Work Order Issuance Within 10 Days',
    time_to_solve: '4 To 6 Weeks',
    govt_reply: 'Public Works Department (Roads Wing) has added this section to the annual state corridor overhaul budget.',
  },
  {
    category: 'Water',
    problem: 'Underground pipeline rupture and contaminated municipal reservoir supply',
    location: 'Ward 12, Rampur, Uttar Pradesh',
    state: 'Uttar Pradesh',
    districtName: 'Rampur',
    city: 'Rampur',
    problemLocation: 'Central Water Works',
    urgency: 'High',
    affected_population: '28,000 families',
    recommendation: 'Deploy emergency water tankers and replace cracked 200mm ductile iron distribution pipeline.',
    translated_text: 'Contaminated tap water reported across multiple residential colonies.',
    detected_language: 'English (India)',
    sentiment: 'Urgent Concern',
    confidence: 0.95,
    govt_deadline: 'Immediate Water Tanker Deployment Within 24 Hours',
    time_to_solve: '1 To 2 Weeks',
    govt_reply: 'Jal Nigam engineering squad deployed for line flushing and leak repair under Jal Jeevan Mission.',
  },
];

const getRandomFeedIndex = () => Math.floor(Math.random() * SAMPLE_LIVE_FEEDS.length);

export const CitizenPortal: React.FC<CitizenPortalProps> = ({
  districts,
  citizenRequests,
  isFirestoreReady,
  onNewFeedbackSubmitted,
  onNavigateToDashboard,
}) => {
  // Left Column Sub-Tab: 'form' | 'voice' | 'contact'
  const [activeSubTab, setActiveSubTab] = useState<'form' | 'voice' | 'contact'>('form');

  // Form State
  const [stateInput, setStateInput] = useState<string>('');
  const [districtInput, setDistrictInput] = useState<string>('');
  const [cityInput, setCityInput] = useState<string>('');
  const [problemLocationInput, setProblemLocationInput] = useState<string>('');
  const [categoryInput, setCategoryInput] = useState<CategoryType>('' as CategoryType);
  const [urgencyInput, setUrgencyInput] = useState<UrgencyLevel>('' as UrgencyLevel);
  const [descriptionInput, setDescriptionInput] = useState<string>('');

  // State / District Autocomplete UI Dropdown Controls
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState<boolean>(false);
  const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState<boolean>(false);
  const stateContainerRef = useRef<HTMLDivElement>(null);
  const districtContainerRef = useRef<HTMLDivElement>(null);

  // Voice Recording Simulator
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // AI Analyzer State (Right Column)
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [feedIndex, setFeedIndex] = useState<number>(-1);
  const [sampleFeedResult, setSampleFeedResult] = useState<AIAnalysisResult | null>(null);
  const [formAnalysisResult, setFormAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [lastSubmittedId, setLastSubmittedId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionError, setSubmissionError] = useState<string>('');

  const requestToFeed = (request: CitizenRequest): AIAnalysisResult => ({
    category: request.category,
    problem: request.problem,
    location: request.location,
    state: request.state,
    districtName: request.districtName,
    city: request.city,
    problemLocation: request.problemLocation,
    urgency: request.urgency,
    affected_population: request.affectedPopulation || 'Not provided',
    recommendation: request.recommendation || 'No government action recorded yet.',
    translated_text: request.translatedText || request.message,
    detected_language: request.originalLanguage,
    sentiment: request.urgency === 'High' ? 'Critical' : 'Urgent Concern',
    confidence: request.confidence || 0,
    govt_deadline: request.govtDeadline,
    time_to_solve: request.timeToSolve,
    govt_reply: request.govtReply,
  });

  useEffect(() => {
    if (citizenRequests.length === 0) {
      setSampleFeedResult(null);
      setFeedIndex(-1);
      return;
    }
    const randomIndex = Math.floor(Math.random() * citizenRequests.length);
    setFeedIndex(randomIndex);
    setSampleFeedResult(requestToFeed(citizenRequests[randomIndex]));
  }, [citizenRequests]);

  // Close autocomplete dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (stateContainerRef.current && !stateContainerRef.current.contains(e.target as Node)) {
        setIsStateDropdownOpen(false);
      }
      if (districtContainerRef.current && !districtContainerRef.current.contains(e.target as Node)) {
        setIsDistrictDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter States list based on user input
  const filteredStates = statesData.states.filter((s) =>
    s.state.toLowerCase().includes(stateInput.toLowerCase().trim())
  );

  // Filter Districts list
  const currentSelectedStateObj = statesData.states.find(
    (s) => s.state.toLowerCase() === stateInput.toLowerCase().trim()
  );

  const availableDistricts: string[] = currentSelectedStateObj
    ? currentSelectedStateObj.districts
    : Array.from(new Set(statesData.states.flatMap((s) => s.districts)));

  const filteredDistricts = availableDistricts.filter((d) =>
    d.toLowerCase().includes(districtInput.toLowerCase().trim())
  );

  // Analyze text with AI
  const analyzeWithAI = async (
    textToAnalyze: string,
    currentCategory: CategoryType,
    urgencyVal: UrgencyLevel,
    stateVal: string,
    districtVal: string,
    cityVal: string,
    locationVal: string
  ) => {
    if (!textToAnalyze.trim()) return;
    setIsAnalyzing(true);

    const fullLocation = [locationVal, cityVal, districtVal, stateVal].filter(Boolean).join(', ');

    try {
      const res = await fetch('/api/analyze-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToAnalyze,
          districtHint: fullLocation || districtVal || 'Haldia Sector, West Bengal',
          categoryHint: currentCategory,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setFormAnalysisResult({
          ...json.data,
          category: json.data.category || currentCategory,
          urgency: json.data.urgency || urgencyVal,
          location: fullLocation || json.data.location,
          state: stateVal,
          districtName: districtVal,
          city: cityVal,
          problemLocation: locationVal,
          govt_deadline: json.data.govt_deadline || (urgencyVal === 'High' ? 'Site Inspection Within 5 Days • Resolution Target 21 Days' : 'Site Inspection Within 14 Days • Resolution Target 30 Days'),
          time_to_solve: json.data.time_to_solve || (urgencyVal === 'High' ? '2 To 3 Weeks' : '4 To 6 Weeks'),
          govt_reply: json.data.govt_reply || `Grievance reference logged under Digital Public Infrastructure Priority Cell. Directorate of Public Works and District Planning Committee notified for budget allocation.`,
        });
      }
    } catch (err) {
      console.error('AI Analysis failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Voice recording toggle handler
  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      const voiceTranscription = 'Our primary healthcare sub-centre in the village lacks medical oxygen and permanent doctors. Patients are being directed 30 km away during emergencies.';
      setDescriptionInput(voiceTranscription);
      setCategoryInput('Healthcare');
      setUrgencyInput('High');
      analyzeWithAI(voiceTranscription, 'Healthcare', 'High', stateInput, districtInput, cityInput, problemLocationInput);
    } else {
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!descriptionInput.trim()) return;
    setSubmissionError('');
    setIsSubmitting(true);

    const fullLocation = [problemLocationInput, cityInput, districtInput, stateInput].filter(Boolean).join(', ');
    const newReqId = `IND-${Date.now().toString().slice(-4)}`;

    const matchedDist = districts.find((d) =>
      d.name.toLowerCase().includes(districtInput.toLowerCase()) ||
      d.region.toLowerCase().includes(stateInput.toLowerCase())
    ) || districts[0];

    const finalReq: CitizenRequest = {
      id: newReqId,
      message: descriptionInput,
      originalLanguage: 'English (India)',
      translatedText: descriptionInput,
      category: categoryInput,
      problem: formAnalysisResult?.problem || `${categoryInput} Infrastructure Deficit`,
      location: fullLocation,
      state: stateInput,
      districtName: districtInput,
      city: cityInput,
      problemLocation: problemLocationInput,
      districtId: matchedDist.id,
      urgency: urgencyInput,
      affectedPopulation: formAnalysisResult?.affected_population || `~${matchedDist.population.toLocaleString()} Citizens`,
      recommendation: formAnalysisResult?.recommendation || `Fast-track development of upgraded ${categoryInput.toLowerCase()} infrastructure in ${districtInput}.`,
      createdAt: 'Just Now',
      channel: activeSubTab === 'voice' ? 'Voice' : 'Web',
      status: 'Prioritized',
      confidence: formAnalysisResult?.confidence || 0.98,
      govtDeadline: formAnalysisResult?.govt_deadline,
      timeToSolve: formAnalysisResult?.time_to_solve,
      govtReply: formAnalysisResult?.govt_reply,
    };

    try {
      const currentUser = firebaseAuth.currentUser;
      const firestoreRequest = Object.fromEntries(
        Object.entries(finalReq).filter(([, value]) => value !== undefined)
      );
      await addDoc(collection(firestore, 'grievances'), {
        ...firestoreRequest,
        submittedBy: currentUser?.uid || 'anonymous',
        submittedByEmail: currentUser?.email || null,
        createdAt: serverTimestamp(),
        clientCreatedAt: new Date().toISOString(),
      });

      onNewFeedbackSubmitted(finalReq, matchedDist.id);
      setLastSubmittedId(newReqId);
      setSubmissionSuccess(true);

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.65 },
      });
    } catch (error) {
      console.error('Firestore grievance submission failed:', error);
      const errorCode = (error as { code?: string }).code;
      setSubmissionError(
        errorCode === 'permission-denied'
          ? 'Firestore permission denied. The Firebase project rules must allow grievance creation.'
          : 'Unable to save your grievance. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Load Preset
  const handleApplyPreset = (preset: typeof QUICK_SAMPLE_PRESETS[0]) => {
    setStateInput(preset.state);
    setDistrictInput(preset.district);
    setCityInput(preset.city);
    setProblemLocationInput(preset.location);
    setCategoryInput(preset.category);
    setUrgencyInput(preset.urgency);
    setDescriptionInput(preset.description);
    analyzeWithAI(preset.description, preset.category, preset.urgency, preset.state, preset.district, preset.city, preset.location);
  };

  // Next Random Feed
  const handleNextRandomFeed = () => {
    if (citizenRequests.length === 0) {
      setSampleFeedResult(null);
      return;
    }
    let nextIdx = Math.floor(Math.random() * citizenRequests.length);
    while (citizenRequests.length > 1 && nextIdx === feedIndex) {
      nextIdx = Math.floor(Math.random() * citizenRequests.length);
    }
    setFeedIndex(nextIdx);
    setSampleFeedResult(requestToFeed(citizenRequests[nextIdx]));
    setFormAnalysisResult(null);
    setStateInput('');
    setDistrictInput('');
    setCityInput('');
    setProblemLocationInput('');
    setCategoryInput('' as CategoryType);
    setUrgencyInput('' as UrgencyLevel);
    setDescriptionInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Banner Heading in Title Case */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Citizen Grievance & Prioritization Portal
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30">
              National DPI Cell
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Submit Public Infrastructure Grievances in English (India). AI Extracts Structured Data, Computes Resolution Deadlines, and Updates District Priority Indexes.
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: [Grievance Form] [AI Voice Analysis] [Official Contact]      */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-[#0e1626] border-2 border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative">
            
            {/* Top 3 Sub-Tabs in Title Case */}
            <div className="flex items-center rounded-2xl bg-slate-950 p-1.5 border border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => setActiveSubTab('form')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all text-center ${
                  activeSubTab === 'form'
                    ? 'bg-amber-400 text-slate-950 shadow-lg scale-[1.01]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Grievance Form
              </button>

              <button
                type="button"
                onClick={() => setActiveSubTab('voice')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all text-center flex items-center justify-center space-x-1.5 ${
                  activeSubTab === 'voice'
                    ? 'bg-amber-400 text-slate-950 shadow-lg scale-[1.01]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>AI Voice Analysis</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSubTab('contact')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all text-center flex items-center justify-center space-x-1.5 ${
                  activeSubTab === 'contact'
                    ? 'bg-amber-400 text-slate-950 shadow-lg scale-[1.01]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>Official Contact</span>
              </button>
            </div>

            {/* TAB 1: FORM */}
            {activeSubTab === 'form' && (
              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* ROW 1: State | District */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* State Autocomplete Input */}
                  <div className="relative" ref={stateContainerRef}>
                    <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1 text-amber-400" />
                        Select State
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">Type To Search</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={stateInput}
                        onChange={(e) => {
                          setStateInput(e.target.value);
                          setIsStateDropdownOpen(true);
                        }}
                        onFocus={() => setIsStateDropdownOpen(true)}
                        placeholder="e.g. West Bengal, Maharashtra"
                        className="w-full bg-slate-950/80 border-2 border-slate-700/80 rounded-2xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setIsStateDropdownOpen(!isStateDropdownOpen)}
                        className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    {/* State Autocomplete Dropdown */}
                    {isStateDropdownOpen && (
                      <div className="absolute z-50 left-0 right-0 mt-1.5 max-h-52 overflow-y-auto bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl divide-y divide-slate-800">
                        {filteredStates.length > 0 ? (
                          filteredStates.map((s) => (
                            <div
                              key={s.state}
                              onClick={() => {
                                setStateInput(s.state);
                                setIsStateDropdownOpen(false);
                                if (!s.districts.includes(districtInput)) {
                                  setDistrictInput(s.districts[0] || '');
                                }
                              }}
                              className="px-4 py-2.5 text-xs sm:text-sm text-slate-200 hover:bg-amber-400/20 hover:text-amber-300 cursor-pointer transition flex items-center justify-between"
                            >
                              <span className="font-semibold">{s.state}</span>
                              <span className="text-xs text-slate-500 font-mono">
                                {s.districts.length} Districts
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-xs text-slate-500">No Matching States Found</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* District Autocomplete Input */}
                  <div className="relative" ref={districtContainerRef}>
                    <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span className="flex items-center">
                        <Building2 className="w-4 h-4 mr-1 text-indigo-400" />
                        Select District
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {currentSelectedStateObj ? `${currentSelectedStateObj.state}` : 'All Districts'}
                      </span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={districtInput}
                        onChange={(e) => {
                          setDistrictInput(e.target.value);
                          setIsDistrictDropdownOpen(true);
                        }}
                        onFocus={() => setIsDistrictDropdownOpen(true)}
                        placeholder="e.g. Purba Medinipur, Patna"
                        className="w-full bg-slate-950/80 border-2 border-slate-700/80 rounded-2xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => setIsDistrictDropdownOpen(!isDistrictDropdownOpen)}
                        className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    {/* District Autocomplete Dropdown */}
                    {isDistrictDropdownOpen && (
                      <div className="absolute z-50 left-0 right-0 mt-1.5 max-h-52 overflow-y-auto bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl divide-y divide-slate-800">
                        {filteredDistricts.length > 0 ? (
                          filteredDistricts.map((dist) => (
                            <div
                              key={dist}
                              onClick={() => {
                                setDistrictInput(dist);
                                setIsDistrictDropdownOpen(false);
                              }}
                              className="px-4 py-2.5 text-xs sm:text-sm text-slate-200 hover:bg-indigo-500/20 hover:text-indigo-300 cursor-pointer transition font-semibold"
                            >
                              {dist}
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-xs text-slate-500">No Matching Districts Found</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* ROW 2: City | Problem Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2">
                      City / Town / Block
                    </label>
                    <input
                      type="text"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      placeholder="e.g. Haldia, Kalyanpur, Durgapur"
                      className="w-full bg-slate-950/80 border-2 border-slate-700/80 rounded-2xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2">
                      Problem Location / Landmark
                    </label>
                    <input
                      type="text"
                      value={problemLocationInput}
                      onChange={(e) => setProblemLocationInput(e.target.value)}
                      placeholder="e.g. Ward 4 Main Road, Near PHC Clinic"
                      className="w-full bg-slate-950/80 border-2 border-slate-700/80 rounded-2xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                {/* ROW 3: Category Of Problem | Urgency Level */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label className="block min-h-10 text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2 flex items-start">
                      <Tag className="w-4 h-4 mr-1.5 text-emerald-400" />
                      Category Of Problem
                    </label>
                    <select
                      value={categoryInput}
                      onChange={(e) => {
                        const val = e.target.value as CategoryType;
                        setCategoryInput(val);
                        analyzeWithAI(descriptionInput, val, urgencyInput, stateInput, districtInput, cityInput, problemLocationInput);
                      }}
                      className="w-full bg-slate-950 border-2 border-slate-700/80 rounded-2xl px-4 py-3 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold"
                    >
                      <option value="">Select Category</option>
                      <option value="Healthcare">🏥 Healthcare & Hospitals</option>
                      <option value="Roads">🛣️ Roads & Highways</option>
                      <option value="Water">🚰 Drinking Water & Sanitation</option>
                      <option value="Education">🏫 Education & Schools</option>
                      <option value="Electricity">⚡ Electricity & Grid</option>
                      <option value="Internet">🌐 Internet & Broadband</option>
                      <option value="Transport">🚌 Public Transport & Mobility</option>
                    </select>
                  </div>

                  {/* Urgency Level */}
                  <div>
                    <label className="block min-h-10 text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2 flex items-start">
                      <Flame className="w-4 h-4 mr-1.5 text-rose-400" />
                      Urgency Level (High, Medium, Low)
                    </label>
                    <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1.5 rounded-2xl border-2 border-slate-700/80">
                      {(['High', 'Medium', 'Low'] as UrgencyLevel[]).map((level) => {
                        const isSelected = urgencyInput === level;
                        const colors =
                          level === 'High'
                            ? isSelected
                              ? 'bg-rose-500 text-white font-extrabold shadow-md'
                              : 'text-rose-400 hover:bg-rose-500/10'
                            : level === 'Medium'
                            ? isSelected
                              ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md'
                              : 'text-amber-400 hover:bg-amber-500/10'
                            : isSelected
                            ? 'bg-emerald-500 text-white font-extrabold shadow-md'
                            : 'text-emerald-400 hover:bg-emerald-500/10';

                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => {
                              setUrgencyInput(level);
                              analyzeWithAI(descriptionInput, categoryInput, level, stateInput, districtInput, cityInput, problemLocationInput);
                            }}
                            className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition ${colors}`}
                          >
                            {level}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* ROW 4: Description Of Problem */}
                <div>
                  <div className="flex items-center mb-2">
                    <label className="block text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center">
                      <FileText className="w-4 h-4 mr-1.5 text-cyan-400" />
                      Description Of Problem
                    </label>
                  </div>
                  <textarea
                    rows={4}
                    value={descriptionInput}
                    onChange={(e) => {
                      setDescriptionInput(e.target.value);
                      analyzeWithAI(e.target.value, categoryInput, urgencyInput, stateInput, districtInput, cityInput, problemLocationInput);
                    }}
                    placeholder="Provide Specific Details Regarding The Infrastructure Defect In English (India)..."
                    className="w-full bg-slate-950/80 border-2 border-slate-700/80 rounded-2xl p-4 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 leading-relaxed"
                  />
                </div>

                {/* ROW 5: Submit Grievance */}
                <button
                  type="submit"
                  id="submit-citizen-problem-btn"
                  disabled={!descriptionInput.trim() || isAnalyzing || isSubmitting}
                  className="w-full py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-base shadow-xl shadow-amber-500/25 flex items-center justify-center space-x-2 transition-all transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                  <span>{isSubmitting ? 'Saving Grievance...' : 'Submit Citizen Grievance'}</span>
                </button>
                {submissionError && (
                  <p className="text-sm text-rose-300 text-center" role="alert">{submissionError}</p>
                )}
              </form>
            )}

            {/* TAB 2: AI VOICE ANALYSIS */}
            {activeSubTab === 'voice' && (
              <div className="py-8 space-y-6 text-center animate-fade-in">
                <div className="max-w-md mx-auto space-y-5">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 p-1 flex items-center justify-center shadow-xl shadow-amber-500/20">
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className={`w-full h-full rounded-full flex items-center justify-center transition-all ${
                        isRecording ? 'bg-rose-600 animate-pulse' : 'bg-slate-950 hover:bg-slate-900'
                      }`}
                    >
                      {isRecording ? <MicOff className="w-10 h-10 text-white" /> : <Mic className="w-10 h-10 text-amber-400" />}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-white">
                      {isRecording ? `Recording Audio... (${recordingSeconds}s)` : 'Speak Your Grievance (Voice AI)'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Click The Microphone To Record. AI Transcribes In English (India) And Automatically Populates The Grievance Data.
                    </p>
                  </div>

                  {/* Audio Wave Simulation */}
                  {isRecording && (
                    <div className="flex items-center justify-center space-x-2 py-4">
                      {[28, 48, 70, 36, 60, 80, 40, 24, 52, 75, 36].map((h, i) => (
                        <div
                          key={i}
                          className="w-1.5 bg-amber-400 rounded-full animate-bounce"
                          style={{ height: `${h}px`, animationDelay: `${i * 0.08}s` }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => setActiveSubTab('form')}
                      className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs sm:text-sm font-bold"
                    >
                      Return To Form Review
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: OFFICIAL CONTACT */}
            {activeSubTab === 'contact' && (
              <div className="py-5 space-y-5 text-left animate-fade-in">
                <div className="bg-slate-950/90 rounded-2xl p-5 border border-slate-800 space-y-4">
                  <h3 className="text-base font-extrabold text-amber-300 flex items-center">
                    <ShieldCheck className="w-5 h-5 mr-2 text-amber-400" />
                    Official Citizen Grievance & Nodal Contact Cell
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Citizens Can Also Register Complaints Directly Via National Toll-Free Helpline Or Official WhatsApp Bot:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                      <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold mb-1.5">
                        <Phone className="w-4 h-4" />
                        <span>National Toll-Free Helpline</span>
                      </div>
                      <p className="text-base font-extrabold text-white font-mono">1800-11-2026</p>
                      <p className="text-xs text-slate-400 mt-0.5">24x7 Citizen Infrastructure Cell</p>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                      <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold mb-1.5">
                        <MessageSquare className="w-4 h-4" />
                        <span>WhatsApp Grievance Bot</span>
                      </div>
                      <p className="text-base font-extrabold text-white font-mono">+91 98765 43210</p>
                      <p className="text-xs text-slate-400 mt-0.5">Instant AI Bot Ingestion</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 text-xs sm:text-sm text-slate-400 flex items-center justify-between">
                    <span>Email: <strong className="text-slate-200">grievance.dpi@gov.in</strong></span>
                    <span>Service Level Agreement: <strong className="text-emerald-400">7 To 21 Days</strong></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submission Success Notification */}
          {submissionSuccess && (
            <div className="bg-emerald-500/10 border-2 border-emerald-500/40 rounded-3xl p-6 shadow-2xl backdrop-blur-xl animate-fade-in">
              <div className="flex items-start space-x-3.5">
                <CheckCircle2 className="w-7 h-7 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-extrabold text-emerald-300 text-base sm:text-lg">
                    Grievance Ingested & District Scores Recalculated!
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Grievance ID <span className="font-mono text-emerald-300 font-bold">{lastSubmittedId}</span> Successfully Assigned For{' '}
                    <strong className="text-white">{districtInput}, {stateInput}</strong>.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      onClick={onNavigateToDashboard}
                      className="px-5 py-2.5 bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-md hover:bg-emerald-300 transition flex items-center space-x-2"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>Inspect Impact On Govt Dashboard</span>
                    </button>
                    <button
                      onClick={() => setSubmissionSuccess(false)}
                      className="px-4 py-2.5 bg-slate-800 text-slate-300 text-xs sm:text-sm font-bold rounded-xl hover:bg-slate-700 transition"
                    >
                      Submit Another Grievance
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: AI Analyzer (Real-Time Grievance Stream)                     */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0e1626] border-2 border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative">
            
            {/* Header in Title Case */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-extrabold text-base sm:text-lg text-white">
                    AI Analysis Engine <span className="text-xs font-normal text-slate-400">(Real-Time Stream)</span>
                  </h2>
                  <p className="text-xs text-slate-400 font-mono">
                    Automated Priority Extraction • English (India)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextRandomFeed}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-400/30 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition shadow-sm cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                <span>Next Sample Feed</span>
              </button>
            </div>

            {/* 5 Distinct Cards in Title Case */}
            <div className="space-y-3.5">
              
              {/* CARD 1: Problem Category */}
              <div className="bg-slate-950/80 border-2 border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                    Problem Category
                  </span>
                  <div className="flex items-center space-x-2.5">
                    <span className="text-base font-extrabold text-white">
                      {sampleFeedResult?.category || 'Waiting For Sample Feed'}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                      (sampleFeedResult?.urgency || '') === 'High'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {sampleFeedResult?.urgency || 'Priority'}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 font-mono block">AI Confidence</span>
                  <span className="text-sm font-extrabold text-emerald-400">
                    {sampleFeedResult ? `${Math.round(sampleFeedResult.confidence * 100)}%` : '--'}
                  </span>
                </div>
              </div>

              {/* CARD 2: Problem Summary (Concise) */}
              <div className="bg-slate-950/80 border-2 border-slate-800 rounded-2xl p-4">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Problem Summary (Concise)
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-100 leading-snug">
                  {sampleFeedResult?.problem || 'Waiting For Sample Feed...'}
                </p>
              </div>

              {/* CARD 3: Location Details */}
              <div className="bg-slate-950/80 border-2 border-slate-800 rounded-2xl p-4">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Location Details
                </span>
                <div className="flex items-start space-x-2.5">
                  <MapPin className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-slate-200">
                    {sampleFeedResult?.location || 'Waiting For Sample Feed...'}
                  </p>
                </div>
              </div>

              {/* CARD 4: Recommended Govt Action */}
              <div className="bg-slate-950/80 border-2 border-slate-800 rounded-2xl p-4">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5 text-emerald-400">
                  Recommended Govt Action
                </span>
                <p className="text-sm font-semibold text-emerald-300 leading-relaxed">
                  "{sampleFeedResult?.recommendation || 'Waiting For Sample Feed Recommendation...'}"
                </p>
              </div>

              {/* CARD 5: AI Executive Summation */}
              <div className="bg-gradient-to-br from-indigo-950/50 via-slate-950 to-slate-950 border-2 border-indigo-500/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                    AI Executive Summation
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Official Brief</span>
                </div>

                <div className="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-200">
                  {/* Timeline Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-xs font-extrabold text-slate-400 uppercase block">Govt Resolution Deadline</span>
                      <span className="text-xs sm:text-sm font-bold text-rose-300 flex items-center mt-1">
                        <Calendar className="w-4 h-4 mr-1.5 text-rose-400" />
                        {sampleFeedResult?.govt_deadline || 'Waiting For Sample Feed'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-extrabold text-slate-400 uppercase block">Estimated Time To Resolve</span>
                      <span className="text-xs sm:text-sm font-bold text-amber-300 flex items-center mt-1">
                        <Clock className="w-4 h-4 mr-1.5 text-amber-400" />
                        {sampleFeedResult?.time_to_solve || 'Waiting For Sample Feed'}
                      </span>
                    </div>
                  </div>

                  {/* Govt Reply Paragraph */}
                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    <span className="text-xs font-extrabold text-cyan-400 uppercase block mb-1">
                      Official Department Acknowledgment:
                    </span>
                    <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                      "{sampleFeedResult?.govt_reply || 'Waiting For Sample Feed Acknowledgment.'}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
