import React, { useState } from 'react';
import { 
  Users, 
  CheckCircle2, 
  MapPin, 
  Activity, 
  Flame, 
  Building2, 
  TrendingUp, 
  Sparkles, 
  ChevronDown, 
  Search,
  Clock, 
  ShieldCheck, 
  HelpCircle
} from 'lucide-react';
import { DistrictData, CitizenRequest, CategoryType } from '../types';
import statesDataJson from '../states-and-districts.json';

interface StateItem {
  state: string;
  districts: string[];
}

const realDistrictOptions = (statesDataJson as { states: StateItem[] }).states.flatMap((state) =>
  state.districts.map((district) => ({
    id: `${state.state}:${district}`,
    name: district.trim(),
    state: state.state,
  }))
);

interface GovernmentDashboardProps {
  districts: DistrictData[];
  citizenRequests: CitizenRequest[];
  onSelectDistrictForBriefing: (district: DistrictData) => void;
  onOpenFormulaModal: () => void;
}

export const GovernmentDashboard: React.FC<GovernmentDashboardProps> = ({
  districts,
  citizenRequests,
  onSelectDistrictForBriefing,
  onOpenFormulaModal,
}) => {
  const defaultDistrict = realDistrictOptions.find(
    (district) => district.state === 'West Bengal' && district.name === 'Purba Medinipur'
  ) || realDistrictOptions[0];
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(defaultDistrict.id);
  const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState<boolean>(false);
  const [districtSearch, setDistrictSearch] = useState<string>('');
  const filteredDistrictOptions = realDistrictOptions.filter((district) => {
    const searchTerm = districtSearch.trim().toLowerCase();
    return !searchTerm || `${district.name} ${district.state}`.toLowerCase().includes(searchTerm);
  });

  // Selected District object & priority calculations
  const selectedDistrictOption = realDistrictOptions.find((district) => district.id === selectedDistrictId) || defaultDistrict;
  const selectedDistrict = districts.find((d) => d.name.toLowerCase() === selectedDistrictOption.name.toLowerCase()) || {
    id: selectedDistrictOption.id,
    name: selectedDistrictOption.name,
    region: selectedDistrictOption.state,
    country: 'India',
    population: 0,
    roadIndex: 50,
    healthcareIndex: 50,
    waterIndex: 50,
    educationIndex: 50,
    electricityIndex: 50,
    internetIndex: 50,
    transportIndex: 50,
    investmentCr: 0,
    coordinates: { x: 50, y: 50 },
    citizenRequests: 0,
    highPriorityRequests: 0,
    categoryBreakdown: {
      Healthcare: 0,
      Roads: 0,
      Water: 0,
      Education: 0,
      Electricity: 0,
      Internet: 0,
      Transport: 0,
    },
  };
  const districtRequests = citizenRequests.filter((request) =>
    request.districtId === selectedDistrictOption.id ||
    request.districtName?.trim().toLowerCase() === selectedDistrictOption.name.toLowerCase()
  );
  const liveCategoryBreakdown = (Object.keys(selectedDistrict.categoryBreakdown) as CategoryType[]).reduce((counts, category) => {
    counts[category] = districtRequests.filter((request) => request.category === category).length;
    return counts;
  }, {} as Record<CategoryType, number>);
  const totalRequests = districtRequests.length;
  const highPriorityRequests = districtRequests.filter((request) => request.urgency === 'High').length;
  const solvedRequests = districtRequests.filter((request) =>
    request.status === 'Action Scheduled' || request.status === 'Solved & Verified'
  ).length;
  const topCategory = (Object.entries(liveCategoryBreakdown).sort(([, left], [, right]) => right - left)[0]?.[0] || null) as CategoryType | null;
  const priorityScore = totalRequests === 0
    ? 0
    : Math.min(100, Math.round(
      Math.min(60, totalRequests * 10) +
      Math.min(30, highPriorityRequests * 15) +
      Math.min(10, solvedRequests * 5)
    ));

  // Category breakdown for horizontal bars in Title Case
  const categoryStats: {
    name: string;
    key: CategoryType;
    count: number;
    indexScore: number | null;
    color: string;
    icon: string;
  }[] = [
    {
      name: 'Healthcare & Hospitals',
      key: 'Healthcare',
      count: liveCategoryBreakdown.Healthcare,
      indexScore: null,
      color: 'bg-rose-500',
      icon: '🏥',
    },
    {
      name: 'Roads & Highways',
      key: 'Roads',
      count: liveCategoryBreakdown.Roads,
      indexScore: null,
      color: 'bg-amber-500',
      icon: '🛣️',
    },
    {
      name: 'Drinking Water & Sanitation',
      key: 'Water',
      count: liveCategoryBreakdown.Water,
      indexScore: null,
      color: 'bg-sky-500',
      icon: '🚰',
    },
    {
      name: 'Education & Schools',
      key: 'Education',
      count: liveCategoryBreakdown.Education,
      indexScore: null,
      color: 'bg-purple-500',
      icon: '🏫',
    },
    {
      name: 'Electricity & Power Grid',
      key: 'Electricity',
      count: liveCategoryBreakdown.Electricity,
      indexScore: null,
      color: 'bg-yellow-500',
      icon: '⚡',
    },
    {
      name: 'Internet & Broadband',
      key: 'Internet',
      count: liveCategoryBreakdown.Internet,
      indexScore: null,
      color: 'bg-indigo-500',
      icon: '🌐',
    },
    {
      name: 'Public Transport & Mobility',
      key: 'Transport',
      count: liveCategoryBreakdown.Transport,
      indexScore: null,
      color: 'bg-emerald-500',
      icon: '🚌',
    },
  ];

  const maxCategoryCount = Math.max(...categoryStats.map((c) => c.count), 1);

  const districtFeedItems = citizenRequests
    .filter((request) => request.districtId === selectedDistrictOption.id || request.districtName?.trim().toLowerCase() === selectedDistrictOption.name.toLowerCase())
    .slice(0, 6)
    .map((request) => ({
      id: request.id,
      problem: request.problem,
      category: request.category,
      location: request.location,
      status: request.status,
      fixStatus: request.recommendation || 'No government action recorded yet.',
      timeAgo: request.createdAt,
      urgency: request.urgency,
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Banner Heading in Title Case */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Government Resource & Priority Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Real-Time Synthesis Of Citizen Demand With Municipal Infrastructure Indexes To Pinpoint Priority Hotspots.
          </p>
        </div>

        {/* Top-Right District Selector */}
        <div className="relative self-start md:self-center">
          <button
            onClick={() => {
              setIsDistrictDropdownOpen(!isDistrictDropdownOpen);
              if (isDistrictDropdownOpen) setDistrictSearch('');
            }}
            className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold rounded-2xl text-sm shadow-xl shadow-amber-500/25 flex items-center space-x-2.5 transition cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-slate-950" />
            <span>{selectedDistrict.name}</span>
            <ChevronDown className="w-4 h-4 text-slate-950 ml-1" />
          </button>

          {/* District Dropdown list */}
          {isDistrictDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 z-50 bg-[#0e1626] border-2 border-slate-700 rounded-2xl shadow-2xl p-2.5 divide-y divide-slate-800">
              <div className="px-3 py-2 text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Select Indian District:
              </div>
              <div className="relative px-1.5 pb-2">
                <Search className="absolute left-4 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="search"
                  value={districtSearch}
                  onChange={(event) => setDistrictSearch(event.target.value)}
                  placeholder="Search district or state"
                  aria-label="Search district or state"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="pt-1.5 max-h-64 overflow-y-auto space-y-1.5">
                {filteredDistrictOptions.length > 0 ? filteredDistrictOptions.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      setSelectedDistrictId(d.id);
                      setIsDistrictDropdownOpen(false);
                      setDistrictSearch('');
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition ${
                      selectedDistrictId === d.id
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{d.name}</span>
                    <span className="text-xs text-slate-400 font-mono">
                      {d.state}
                    </span>
                  </button>
                )) : (
                  <div className="px-3.5 py-3 text-xs text-slate-500">
                    No matching districts found.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: [Total Citizen Requests] [Solved & Actioned] + Feed          */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Top Row: 2 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Card 1: Total Citizen Requests */}
            <div className="bg-[#0e1626] border-2 border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                  Total Citizen Requests
                </span>
                <div className="w-9 h-9 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  {totalRequests.toLocaleString()}
                </p>
                <div className="mt-2.5 flex items-center space-x-2 text-xs font-medium">
                  <span className="text-rose-400 font-bold flex items-center">
                    <Flame className="w-4 h-4 mr-1" />
                    {highPriorityRequests} High Urgency
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400">Live Ingested</span>
                </div>
              </div>
            </div>

            {/* Card 2: Solved & Actioned */}
            <div className="bg-[#0e1626] border-2 border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                  Solved & Actioned
                </span>
                <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">
                  {solvedRequests.toLocaleString()}
                </p>
                <div className="mt-2.5 flex items-center space-x-2 text-xs font-medium">
                  <span className="text-emerald-400 font-bold">
                    {totalRequests > 0 ? Math.round((solvedRequests / totalRequests) * 100) : 0}% Resolution Rate
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400">Nodal Verified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Card: Live District Feed */}
          <div className="bg-[#0e1626] border-2 border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <h2 className="text-sm sm:text-base font-extrabold text-white uppercase tracking-wider">
                  Live District AI Feed
                </h2>
              </div>
              <span className="text-xs text-amber-300 font-mono font-bold">
                {selectedDistrict.name}
              </span>
            </div>

            {/* Feed Cards */}
            <div className="space-y-3">
              {districtFeedItems.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-800 px-4 py-8 text-center text-sm text-slate-500">
                  No citizen grievances are stored for this district yet.
                </div>
              ) : districtFeedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950 border-2 border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">{item.timeAgo}</span>
                  </div>

                  <p className="text-sm font-bold text-slate-100 leading-snug">
                    {item.problem}
                  </p>

                  <div className="flex items-center justify-between pt-1.5 text-xs">
                    <span className="text-slate-400 flex items-center font-medium">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-slate-500" />
                      {item.location}
                    </span>
                    <span className="font-bold text-emerald-400 flex items-center">
                      <ShieldCheck className="w-4 h-4 mr-1" />
                      {item.fixStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: District Infrastructure Deficits (Category Breakdown Bars)  */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6">
          <div className="bg-[#0e1626] border-2 border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl space-y-6">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white">
                  District Infrastructure Deficits
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Citizen Grievance Volume & Municipal Asset Index Across Key Sectors
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-extrabold text-slate-400 uppercase block">Priority Score</span>
                <span className="text-2xl font-extrabold text-rose-400 font-mono">
                  {priorityScore} / 100
                </span>
              </div>
            </div>

            {/* Category Breakdown Horizontal Bars in Title Case */}
            <div className="space-y-4 pt-1">
              {categoryStats.map((cat) => {
                const percentage = Math.round((cat.count / maxCategoryCount) * 100);
                const isTopDeficit = topCategory === cat.key;

                return (
                  <div key={cat.name} className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{cat.icon}</span>
                        <span className="font-bold text-slate-200">
                          {cat.name}
                        </span>
                        {isTopDeficit && (
                          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                            #1 Urgent Deficit
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-xs font-mono">
                        <span className="text-slate-400 font-semibold">
                          {cat.count} Requests
                        </span>
                        <span className="font-extrabold text-slate-400">
                          {cat.indexScore === null ? 'Asset index: No Firebase data' : `Index: ${cat.indexScore}/100`}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-[1px]">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${cat.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
