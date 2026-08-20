import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  MessageSquarePlus, 
  LayoutDashboard, 
  Sparkles, 
  Globe2, 
  User, 
  LogOut, 
  LogIn, 
  ShieldCheck, 
  CheckCircle2, 
  X,
  Radio,
  Cpu
} from 'lucide-react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, User as FirebaseUser } from 'firebase/auth';
import { firebaseAuth } from '../firebase';

interface HeaderProps {
  activeTab: 'citizen' | 'dashboard' | 'recommendations' | 'demo';
  setActiveTab: (tab: 'citizen' | 'dashboard' | 'recommendations' | 'demo') => void;
  newRequestsCount: number;
  aiOnline: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  newRequestsCount,
  aiOnline,
}) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [userRole, setUserRole] = useState<'citizen' | 'guest'>('citizen');
  const [citizenName, setCitizenName] = useState('Rahul Sharma');
  const [citizenAadhaar, setCitizenAadhaar] = useState('XXXX-XXXX-4812');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authError, setAuthError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(firebaseAuth, (user) => {
      setFirebaseUser(user);
      setUserRole('citizen');
    });
  }, []);

  const handleSwitchRole = (role: 'citizen' | 'guest') => {
    setUserRole(role);
    setAuthError('');
    setIsAuthModalOpen(false);
  };

  const handleCitizenLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');
    setIsAuthLoading(true);

    try {
      if (authMode === 'signup') {
        await createUserWithEmailAndPassword(firebaseAuth, loginEmail.trim(), loginPassword);
      } else {
        await signInWithEmailAndPassword(firebaseAuth, loginEmail.trim(), loginPassword);
      }
      setLoginPassword('');
      setIsAuthModalOpen(false);
    } catch (error) {
      const code = (error as { code?: string }).code;
      const messages: Record<string, string> = {
        'auth/invalid-credential': 'Invalid email or password.',
        'auth/email-already-in-use': 'An account already exists for this email. Sign in instead.',
        'auth/weak-password': 'Password must be at least 6 characters.',
        'auth/invalid-email': 'Enter a valid email address.',
      };
      setAuthError(messages[code || ''] || `Citizen ${authMode === 'signup' ? 'sign up' : 'sign in'} failed. Please try again.`);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(firebaseAuth);
    setUserRole('guest');
    setIsAuthModalOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0a0f1d]/95 backdrop-blur-xl border-b border-slate-800 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo & Platform Name */}
            <div className="flex items-center space-x-3.5 cursor-pointer" onClick={() => setActiveTab('citizen')}>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-indigo-500 p-[2px] shadow-lg shadow-amber-500/20">
                <div className="w-full h-full bg-[#0a0f1d] rounded-2xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-amber-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center space-x-2.5">
                  <span className="font-extrabold text-lg sm:text-xl text-white tracking-tight">
                    DPI Prioritize
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    🇮🇳 India Core
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium hidden md:block">
                  Digital Public Infrastructure Prioritization Platform • English (India)
                </p>
              </div>
            </div>

            {/* Nav Tabs: [Citizen Dashboard] [Govt Dashboard] [Ask AI] [Login / Logout] */}
            <nav className="flex items-center space-x-2 sm:space-x-3">
              {/* Citizen Dashboard Button */}
              <button
                id="nav-citizen-btn"
                onClick={() => setActiveTab('citizen')}
                className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 shadow-sm ${
                  activeTab === 'citizen'
                    ? 'bg-amber-400 text-slate-950 border-2 border-amber-400 shadow-md shadow-amber-500/25 font-extrabold scale-[1.02]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-slate-700/80'
                }`}
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Citizen Dashboard</span>
              </button>

              {/* Govt Dashboard Button */}
              <button
                id="nav-dashboard-btn"
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 relative shadow-sm ${
                  activeTab === 'dashboard'
                    ? 'bg-amber-400 text-slate-950 border-2 border-amber-400 shadow-md shadow-amber-500/25 font-extrabold scale-[1.02]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-slate-700/80'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Govt Dashboard</span>
                {newRequestsCount > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white animate-pulse">
                    +{newRequestsCount}
                  </span>
                )}
              </button>

              {/* Ask AI Button */}
              <button
                id="nav-ask-ai-btn"
                onClick={() => setActiveTab('recommendations')}
                className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 shadow-sm ${
                  activeTab === 'recommendations'
                    ? 'bg-amber-400 text-slate-950 border-2 border-amber-400 shadow-md shadow-amber-500/25 font-extrabold scale-[1.02]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-slate-700/80'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Ask AI</span>
              </button>

              {/* Login / Logout Button */}
              <button
                id="nav-auth-btn"
                onClick={() => setIsAuthModalOpen(true)}
                className="px-3.5 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30"
              >
                <User className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">
                  {firebaseUser ? 'Citizen Account' : 'Citizen Login'}
                </span>
                <span className="sm:hidden">Auth</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Login/Logout & Profile Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/60"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Citizen Login</h3>
                <p className="text-xs text-slate-400">Email and password authentication</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Option 1: Citizen Login */}
              <div
                onClick={() => {
                  setUserRole('citizen');
                  setAuthError('');
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition ${
                  userRole === 'citizen'
                    ? 'bg-amber-500/15 border-amber-400/50 shadow-md'
                    : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div>
                      <h4 className="text-sm font-semibold text-white">Citizen Portal Login</h4>
                      <p className="text-[11px] text-slate-400">Email and password access</p>
                    </div>
                  </div>
                  {userRole === 'citizen' && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                </div>
              </div>

              {/* Government login is intentionally inactive for now. */}
              <div
                className="p-4 rounded-2xl border bg-slate-900/40 border-slate-800 opacity-60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-3 h-3 rounded-full bg-indigo-400" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-300">Government Official / Admin</h4>
                      <p className="text-[11px] text-slate-500">Login currently unavailable</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Option 3: Guest / Logout */}
              <div
                onClick={() => handleSwitchRole('guest')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                  userRole === 'guest'
                    ? 'bg-slate-700/40 border-slate-500'
                    : 'bg-slate-900/50 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <LogOut className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-medium text-rose-300">Sign Out (Guest View)</span>
                  </div>
                  {userRole === 'guest' && <CheckCircle2 className="w-4 h-4 text-slate-400" />}
                </div>
              </div>
            </div>

            {userRole === 'citizen' && !firebaseUser && (
              <form onSubmit={handleCitizenLogin} className="mt-5 space-y-3 border-t border-slate-800 pt-4">
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950 p-1 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setAuthError('');
                    }}
                    className={`rounded-lg py-2 text-xs font-bold transition ${authMode === 'signin' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError('');
                    }}
                    className={`rounded-lg py-2 text-xs font-bold transition ${authMode === 'signup' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                  >
                    Create Account
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Citizen Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(event) => setLoginEmail(event.target.value)}
                    placeholder="citizen@example.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(event) => setLoginPassword(event.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
                  />
                </div>
                {authError && <p className="text-xs text-rose-300">{authError}</p>}
                <button
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isAuthLoading
                    ? authMode === 'signup' ? 'Creating Account...' : 'Signing In...'
                    : authMode === 'signup' ? 'Create Citizen Account' : 'Sign In As Citizen'}
                </button>
              </form>
            )}

            {firebaseUser && (
              <div className="mt-5 border-t border-slate-800 pt-4">
                <p className="text-xs text-emerald-300 mb-3">Signed in as {firebaseUser.email}</p>
                <button
                  onClick={handleSignOut}
                  className="w-full rounded-xl bg-rose-500/15 px-4 py-2.5 text-sm font-bold text-rose-300 border border-rose-500/30 hover:bg-rose-500/25"
                >
                  Sign Out
                </button>
              </div>
            )}

            <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

