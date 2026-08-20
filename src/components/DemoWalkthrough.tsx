import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  Languages, 
  Flame, 
  Building2, 
  TrendingUp,
  Cpu,
  Layers,
  ArrowLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DistrictData, CitizenRequest } from '../types';

interface DemoWalkthroughProps {
  districts: DistrictData[];
  onTriggerDemoStep: (stepNumber: number) => void;
  onNavigateToTab: (tab: 'citizen' | 'dashboard' | 'recommendations') => void;
}

export const DemoWalkthrough: React.FC<DemoWalkthroughProps> = ({
  districts,
  onTriggerDemoStep,
  onNavigateToTab,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const steps = [
    {
      step: 1,
      title: 'Step 1: Open Citizen Portal & Input Regional Bengali',
      subtitle: 'Multilingual Ingestion (Feature 1 & 2)',
      description: 'Citizen opens mobile/web portal, selects Bengali language, and submits grievance: "আমাদের এলাকায় ভালো হাসপাতাল নেই।" (No proper hospital nearby).',
      badge: 'Input Phase',
      color: 'border-blue-500 bg-blue-500/10 text-blue-300',
      actionPrompt: 'Trigger Ingestion Form',
      highlightData: {
        language: 'Bengali (বাংলা)',
        rawText: 'আমাদের এলাকায় ভালো হাসপাতাল নেই এবং চিকিৎসার জন্য ৩০ কিমি দূরে যেতে হয়।',
        channel: 'Voice / Web',
      },
    },
    {
      step: 2,
      title: 'Step 2: AI Analyzes & Extracts Structured Attributes',
      subtitle: 'Gemini 3.7 Intelligence Extraction (Feature 3)',
      description: 'Gemini AI parses grammar, translates to English, and classifies Category, Urgency, Location, and Problem statement.',
      badge: 'AI Extraction',
      color: 'border-indigo-500 bg-indigo-500/10 text-indigo-300',
      actionPrompt: 'Run Gemini Analysis',
      highlightData: {
        category: 'Healthcare',
        urgency: 'High 🔴',
        location: 'Haldia (District C)',
        problem: 'Lack of emergency healthcare facility',
      },
    },
    {
      step: 3,
      title: 'Step 3: Dashboard Updates Demand Counters in Real-Time',
      subtitle: 'Real-Time Telemetry Synchronization',
      description: 'Government dashboard immediately captures the grievance: Healthcare complaints increment from 1,240 to 1,241 without delay.',
      badge: 'Real-Time Sync',
      color: 'border-cyan-500 bg-cyan-500/10 text-cyan-300',
      actionPrompt: 'Update Live Counters',
      highlightData: {
        beforeCount: '1,240 Requests',
        afterCount: '1,241 Requests (+1 Live)',
        category: 'Healthcare',
      },
    },
    {
      step: 4,
      title: 'Step 4: AI Combines Grievances with Public Infrastructure Data',
      subtitle: 'Data Fusion Engine (Feature 4)',
      description: 'Platform cross-references citizen demand with census population (900,000) and low healthcare accessibility index (30/100).',
      badge: 'Data Fusion',
      color: 'border-amber-500 bg-amber-500/10 text-amber-300',
      actionPrompt: 'Fuse Infrastructure Indexes',
      highlightData: {
        population: '900,000 Residents',
        healthcareIndex: '30 / 100 (Severe Deficit)',
        citizenRequests: '1,842 Total Verified',
      },
    },
    {
      step: 5,
      title: 'Step 5: Priority Score Engine Computes Multi-Factor Formula',
      subtitle: 'Mathematical Prioritization (Feature 5)',
      description: 'Calculates: Citizen Demand (23) + Population Impact (18) + Infrastructure Gap (22) + Urgency (15) + Investment Gap (14) = 92-94 / 100.',
      badge: 'Algorithm Run',
      color: 'border-purple-500 bg-purple-500/10 text-purple-300',
      actionPrompt: 'Compute Formula',
      highlightData: {
        districtA: 'Healthcare Priority = 91/100',
        districtB: 'Healthcare Priority = 42/100',
        districtC: 'Healthcare Priority = 94/100 🔴',
      },
    },
    {
      step: 6,
      title: 'Step 6: Government Dashboard Displays District C as Highest Priority',
      subtitle: 'Executive AI Recommendation (Feature 6 & 7)',
      description: 'Dashboard highlights 🔴 District C — Highest Priority with automated policy memo recommending immediate 100-bed trauma hospital development.',
      badge: 'Executive Outcome',
      color: 'border-rose-500 bg-rose-500/10 text-rose-300',
      actionPrompt: 'Open Official Policy Brief',
      highlightData: {
        priorityResult: '🔴 District C — Highest Priority (94/100)',
        aiRecommendation: 'Prioritize development of a healthcare facility and emergency medical infrastructure.',
        reason: 'High citizen demand + low healthcare infrastructure + high population density.',
      },
    },
  ];

  const handleNextStep = () => {
    if (currentStep < 6) {
      const next = currentStep + 1;
      setCurrentStep(next);
      onTriggerDemoStep(next);
      if (next === 6) {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      const prev = currentStep - 1;
      setCurrentStep(prev);
      onTriggerDemoStep(prev);
    }
  };

  const currentStepData = steps[currentStep - 1];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900/90 via-indigo-950/70 to-slate-900/90 rounded-3xl p-6 sm:p-8 border border-slate-700/50 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1" /> Hackathon Judge Interactive Demonstration (Page 10 & 11)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              End-to-End System Workflow Walkthrough
            </h1>
            <p className="text-slate-400 text-sm mt-0.5 max-w-2xl">
              Follow the exact 6-step demo specified in the architecture document to verify how citizen feedback converts into high-priority government resource allocation.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setCurrentStep(1);
                onTriggerDemoStep(1);
              }}
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-full text-xs font-medium border border-slate-700/50 flex items-center space-x-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Step 1</span>
            </button>
          </div>
        </div>
      </div>

      {/* Step Stepper Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {steps.map((s) => (
          <button
            key={s.step}
            onClick={() => {
              setCurrentStep(s.step);
              onTriggerDemoStep(s.step);
            }}
            className={`p-4 rounded-2xl border text-left transition-all ${
              currentStep === s.step
                ? 'bg-slate-800/80 border-indigo-500/80 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-500/40'
                : currentStep > s.step
                ? 'bg-slate-800/30 border-emerald-500/30 text-slate-300 hover:bg-slate-800/50'
                : 'bg-slate-800/20 border-slate-800/60 text-slate-500 hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-mono font-bold text-indigo-400">
                0{s.step}
              </span>
              {currentStep > s.step && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </div>
            <span className="text-xs font-semibold text-slate-200 block truncate">
              {s.title.split(':')[1] || s.title}
            </span>
          </button>
        ))}
      </div>

      {/* Active Step Highlight Showcase Card */}
      <div className="bg-slate-800/40 rounded-3xl border border-slate-700/50 p-6 sm:p-8 shadow-xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/60">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${currentStepData.color}`}>
                {currentStepData.badge}
              </span>
              <span className="text-xs font-mono text-slate-400">
                Phase {currentStep} of 6
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentStepData.title}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-300 font-medium mt-0.5">
              {currentStepData.subtitle}
            </p>
            <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-3xl leading-relaxed">
              {currentStepData.description}
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start lg:self-center">
            {currentStep > 1 && (
              <button
                onClick={handlePrevStep}
                className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-full text-xs font-medium border border-slate-700/50 flex items-center space-x-1.5 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            )}
            {currentStep < 6 ? (
              <button
                onClick={handleNextStep}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-500/25 flex items-center space-x-2 transition"
              >
                <span>Proceed to Step {currentStep + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => onNavigateToTab('recommendations')}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-500/25 flex items-center space-x-2 transition"
              >
                <span>View Full Executive Briefing</span>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </button>
            )}
          </div>
        </div>

        {/* Step-Specific Deep Dive Showcase */}
        <div className="mt-6">
          {currentStep === 1 && (
            <div className="bg-slate-800/20 rounded-2xl p-5 sm:p-6 border border-slate-800/60 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 flex items-center">
                  <Languages className="w-4 h-4 mr-1.5 text-indigo-400" />
                  Citizen Submission In Bengali:
                </span>
                <button
                  onClick={() => onNavigateToTab('citizen')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium"
                >
                  Open Live Citizen Portal →
                </button>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50 text-slate-100 text-sm font-medium leading-relaxed">
                "{currentStepData.highlightData.rawText}"
              </div>
              <div className="text-xs text-slate-400">
                Language: <strong className="text-slate-200">{currentStepData.highlightData.language}</strong> • Channel: <strong className="text-slate-200">{currentStepData.highlightData.channel}</strong>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="bg-slate-800/20 rounded-2xl p-5 sm:p-6 border border-slate-800/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50 space-y-2">
                <span className="text-xs text-slate-400 block font-medium">Extracted Category & Urgency</span>
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">
                    {currentStepData.highlightData.category}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30">
                    {currentStepData.highlightData.urgency}
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50 space-y-1">
                <span className="text-xs text-slate-400 block font-medium">Target Location & Core Problem</span>
                <p className="text-xs font-bold text-white">
                  {currentStepData.highlightData.location}
                </p>
                <p className="text-xs text-slate-300">
                  "{currentStepData.highlightData.problem}"
                </p>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="bg-slate-800/20 rounded-2xl p-5 sm:p-6 border border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-around gap-4 text-center">
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-700/50 w-full sm:w-auto">
                <span className="text-xs text-slate-400 block">Healthcare Requests Before</span>
                <span className="text-2xl font-bold text-slate-300 font-mono mt-1 block">1,240</span>
              </div>
              <div className="text-xl font-bold text-emerald-400">➔</div>
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-emerald-500/40 w-full sm:w-auto">
                <span className="text-xs text-emerald-400 block font-semibold">Healthcare Requests After (Live)</span>
                <span className="text-2xl font-bold text-emerald-300 font-mono mt-1 block animate-pulse">1,241</span>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="bg-slate-800/20 rounded-2xl p-5 sm:p-6 border border-slate-800/60 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50">
                <span className="text-xs text-slate-400 block">Population Exposure</span>
                <span className="text-sm font-bold text-indigo-300 mt-1 block">{currentStepData.highlightData.population}</span>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50">
                <span className="text-xs text-slate-400 block">Healthcare Index</span>
                <span className="text-sm font-bold text-rose-400 mt-1 block">{currentStepData.highlightData.healthcareIndex}</span>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50">
                <span className="text-xs text-slate-400 block">Citizen Requests</span>
                <span className="text-sm font-bold text-cyan-400 mt-1 block">{currentStepData.highlightData.citizenRequests}</span>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="bg-slate-800/20 rounded-2xl p-5 sm:p-6 border border-slate-800/60 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span>Computed District Comparison (From Spec Page 5):</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-700/50">
                  <span className="text-slate-400 block">District A</span>
                  <span className="text-slate-100 font-bold">Priority: 91 / 100</span>
                </div>
                <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-700/50">
                  <span className="text-slate-400 block">District B</span>
                  <span className="text-emerald-400 font-bold">Priority: 42 / 100</span>
                </div>
                <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-rose-500/50">
                  <span className="text-rose-400 block font-bold">District C</span>
                  <span className="text-rose-300 font-extrabold text-sm">Priority: 94 / 100 🔴</span>
                </div>
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="bg-slate-800/20 rounded-2xl p-5 sm:p-6 border border-rose-500/30 space-y-4">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                <h3 className="font-bold text-rose-300 text-sm sm:text-base">
                  {currentStepData.highlightData.priorityResult}
                </h3>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700/50 space-y-2">
                <span className="text-xs text-slate-400 block font-medium">Automated Policy Directive:</span>
                <p className="text-sm font-semibold text-emerald-300">
                  "{currentStepData.highlightData.aiRecommendation}"
                </p>
                <p className="text-xs text-slate-300 pt-1">
                  <strong>Analytical Rationale:</strong> {currentStepData.highlightData.reason}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
