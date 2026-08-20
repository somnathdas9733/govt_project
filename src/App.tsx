/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CitizenPortal } from './components/CitizenPortal';
import { GovernmentDashboard } from './components/GovernmentDashboard';
import { AIRecommendations } from './components/AIRecommendations';
import { DemoWalkthrough } from './components/DemoWalkthrough';
import { PriorityFormulaModal } from './components/PriorityFormulaModal';
import { INITIAL_DISTRICTS, INITIAL_CITIZEN_REQUESTS } from './data/mockData';
import { DistrictData, CitizenRequest, CategoryType } from './types';
import { Building2, Globe2, Sparkles } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { firestore } from './firebase';

export default function App() {
  const [activeTab, setActiveTab] = useState<'citizen' | 'dashboard' | 'recommendations' | 'demo'>('citizen');
  const [districts, setDistricts] = useState<DistrictData[]>(INITIAL_DISTRICTS);
  const [citizenRequests, setCitizenRequests] = useState<CitizenRequest[]>(INITIAL_CITIZEN_REQUESTS);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData>(INITIAL_DISTRICTS[0]);
  const [newRequestsCount, setNewRequestsCount] = useState<number>(0);
  const [aiOnline, setAiOnline] = useState<boolean>(true);
  const [isFormulaModalOpen, setIsFormulaModalOpen] = useState<boolean>(false);
  const [isFirestoreReady, setIsFirestoreReady] = useState<boolean>(false);

  // Check health on mount
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        setAiOnline(Boolean(data.aiConfigured !== false));
      })
      .catch(() => {
        setAiOnline(true);
      });
  }, []);

  // Firestore is the source of truth for submitted citizen grievances.
  useEffect(() => {
    const unsubscribeRequests = onSnapshot(collection(firestore, 'grievances'), (snapshot) => {
        const requests = snapshot.docs.map((doc) => {
          const data = doc.data() as CitizenRequest & {
            clientCreatedAt?: string;
            createdAt?: string | { seconds?: number; nanoseconds?: number } | null;
          };
          const timestamp = data.createdAt;
          const timestampSeconds = typeof timestamp === 'object'
            ? (timestamp as { seconds?: number } | null)?.seconds
            : undefined;
          const createdAt = timestampSeconds != null
            ? new Date(timestampSeconds * 1000).toLocaleString()
            : timestamp || data.clientCreatedAt || 'Just Now';

          return {
            ...data,
            id: data.id || doc.id,
            createdAt,
          } as CitizenRequest & { clientCreatedAt?: string };
        }).sort((left, right) => (right.clientCreatedAt || '').localeCompare(left.clientCreatedAt || ''));
        setCitizenRequests(requests);
        setDistricts((previousDistricts) => previousDistricts.map((district) => {
          const districtRequests = requests.filter((request) =>
            request.districtId === district.id ||
            request.districtName?.toLowerCase() === district.name.toLowerCase()
          );
          const categoryBreakdown = { ...district.categoryBreakdown };
          (Object.keys(categoryBreakdown) as CategoryType[]).forEach((category) => {
            categoryBreakdown[category] = districtRequests.filter((request) => request.category === category).length;
          });

          return {
            ...district,
            citizenRequests: districtRequests.length,
            highPriorityRequests: districtRequests.filter((request) => request.urgency === 'High').length,
            categoryBreakdown,
          };
        }));
        setIsFirestoreReady(true);
    }, (error) => {
      console.error('Firestore grievance subscription failed:', error);
      setIsFirestoreReady(false);
    });

    return () => {
      unsubscribeRequests();
    };
  }, []);

  // Handle new incoming citizen grievance
  const handleNewFeedbackSubmitted = (newRequest: CitizenRequest, targetDistrictId: string) => {
    setCitizenRequests((prev) => [newRequest, ...prev]);
    setNewRequestsCount((prev) => prev + 1);

    // Update district data & category counts in real-time
    setDistricts((prevDistricts) =>
      prevDistricts.map((d) => {
        if (d.id === targetDistrictId) {
          const updatedBreakdown = { ...d.categoryBreakdown };
          const cat = newRequest.category;
          updatedBreakdown[cat] = (updatedBreakdown[cat] || 0) + 1;

          return {
            ...d,
            citizenRequests: d.citizenRequests + 1,
            highPriorityRequests: newRequest.urgency === 'High' ? d.highPriorityRequests + 1 : d.highPriorityRequests,
            categoryBreakdown: updatedBreakdown,
          };
        }
        return d;
      })
    );
  };

  const handleSelectDistrictForBriefing = (district: DistrictData) => {
    setSelectedDistrict(district);
    setActiveTab('recommendations');
  };

  const handleTriggerDemoStep = (stepNumber: number) => {
    if (stepNumber === 1 || stepNumber === 2) {
      // Ingestion / AI Extraction demo
    } else if (stepNumber === 3) {
      // Live counter update
      setNewRequestsCount((prev) => (prev > 0 ? prev : 1));
    } else if (stepNumber === 6) {
      // Focus District C
      const distC = districts.find((d) => d.id === 'district-c') || districts[0];
      setSelectedDistrict(distC);
    }
  };

  return (
    <div className="min-h-screen bg-[#080d19] text-slate-100 flex flex-col selection:bg-amber-400 selection:text-slate-950 font-sans antialiased">
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        newRequestsCount={newRequestsCount}
        aiOnline={aiOnline}
      />

      {/* Main View Portals */}
      <main className="flex-1 pb-10">
        {activeTab === 'citizen' && (
          <CitizenPortal
            districts={districts}
            citizenRequests={citizenRequests}
            isFirestoreReady={isFirestoreReady}
            onNewFeedbackSubmitted={handleNewFeedbackSubmitted}
            onNavigateToDashboard={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'dashboard' && (
          <GovernmentDashboard
            districts={districts}
            citizenRequests={citizenRequests}
            onSelectDistrictForBriefing={handleSelectDistrictForBriefing}
            onOpenFormulaModal={() => setIsFormulaModalOpen(true)}
          />
        )}

        {activeTab === 'recommendations' && (
          <AIRecommendations
            districts={districts}
            citizenRequests={citizenRequests}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
          />
        )}

        {activeTab === 'demo' && (
          <DemoWalkthrough
            districts={districts}
            onTriggerDemoStep={handleTriggerDemoStep}
            onNavigateToTab={setActiveTab}
          />
        )}
      </main>

      {/* Priority Formula Modal */}
      <PriorityFormulaModal
        isOpen={isFormulaModalOpen}
        onClose={() => setIsFormulaModalOpen(false)}
      />

      {/* Professional Government Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0a0f1d] py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm text-slate-400 gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-amber-400 rounded-lg flex items-center justify-center shadow-md text-slate-950">
              <Building2 className="w-3.5 h-3.5 text-slate-950" />
            </div>
            <span className="font-bold text-slate-200 tracking-tight">
              Digital Public Infrastructure Prioritization Platform — National Development Cell
            </span>
          </div>
          <div className="flex items-center space-x-5 text-xs">
            <span className="flex items-center text-slate-300 font-medium">
              <Globe2 className="w-4 h-4 mr-1.5 text-amber-400" />
              English (India) Edition
            </span>
            <span className="text-slate-700">•</span>
            <span className="flex items-center text-emerald-400 font-semibold">
              <Sparkles className="w-4 h-4 mr-1.5 text-emerald-400" />
              AI Intelligence Engine Active
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
