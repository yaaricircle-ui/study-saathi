import React from 'react';
import { useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import PaymentModal from './components/PaymentModal';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import NotesMarketplacePage from './pages/NotesMarketplacePage';
import NoteDetailPage from './pages/NoteDetailPage';
import SellNotesPage from './pages/SellNotesPage';
import NcertViewerPage from './pages/NcertViewerPage';
import CurrentAffairsPage from './pages/CurrentAffairsPage';
import PyqsPage from './pages/PyqsPage';
import ProfilePage from './pages/ProfilePage';
import CommunityPage from './pages/CommunityPage';
import AiToolsPage from './pages/AiToolsPage';
import MentorsPage from './pages/MentorsPage';
import BecomeMentorPage from './pages/BecomeMentorPage';
import MentorDashboardPage from './pages/MentorDashboardPage';
import StudyMaterialsPage from './pages/StudyMaterialsPage';
import SupportPage from './pages/SupportPage';
import ClassesPage from './pages/ClassesPage';
import SaathiStorePage from './pages/SaathiStorePage';
import TestSeriesPage from './pages/TestSeriesPage';
import TrackSelectorModal from './components/TrackSelectorModal';
import { getAdminPortalUrl } from './config/portals';
import { ArrowLeft } from 'lucide-react';

export default function App() {
  const { currentPage, toast, navigate, goBack } = useApp();
  const adminUrl = getAdminPortalUrl();

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'login':
        return <LoginPage />;
      case 'signup':
        return <SignupPage />;
      case 'notes':
        return <NotesMarketplacePage />;
      case 'note-detail':
        return <NoteDetailPage />;
      case 'sell-notes':
        return <SellNotesPage />;
      case 'study-materials':
        return <NotesMarketplacePage />;
      case 'mentors':
        return <MentorsPage />;
      case 'become-mentor':
      case 'careers':
        return <BecomeMentorPage />;
      case 'mentor-dashboard':
        return <MentorDashboardPage />;
      case 'ncert':
        return <NcertViewerPage />;
      case 'current-affairs':
        return <CurrentAffairsPage />;
      case 'pyqs':
        return <PyqsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'community':
        return <CommunityPage />;
      case 'ai-tools':
        return <AiToolsPage />;
      case 'support':
        return <SupportPage />;
      case 'classes':
        return <ClassesPage />;
      case 'store':
        return <SaathiStorePage />;
      case 'test-series':
        return <TestSeriesPage />;
      case 'admin':
        return (
          <div className="min-h-[60vh] flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white rounded-3xl border border-zinc-200 shadow-lg p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center mx-auto font-black text-lg border border-zinc-800">
                ★
              </div>
              <h2 className="text-xl font-black text-zinc-950">Dedicated Admin Website</h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                StudySaathi's Administrative Portal operates as a separate website linked to the same backend and SQLite database.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={adminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl text-xs transition"
                >
                  Open Admin Website ↗
                </a>
                <button
                  onClick={() => navigate('home')}
                  className="flex-1 py-2.5 px-4 border border-zinc-300 hover:bg-zinc-50 text-zinc-800 font-bold rounded-xl text-xs transition"
                >
                  Back to Student Home
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return <HomePage />;
    }
  };

  const isAdmin = currentPage === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      
      {/* Toast Alert Banner */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className={`px-4 py-3 rounded-xl shadow-2xl border text-xs font-bold flex items-center gap-2.5 text-white ${
            toast.type === 'error'
              ? 'bg-zinc-900 border-zinc-700 shadow-zinc-950/40 border-l-4 border-l-zinc-400'
              : toast.type === 'info'
              ? 'bg-zinc-900 border-zinc-700 shadow-zinc-950/40 text-zinc-200'
              : 'bg-black border-zinc-800 shadow-zinc-950/50 text-white border-l-4 border-l-white'
          }`}>
            <span className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-zinc-400' : 'bg-white'}`}></span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Global Modals & Drawers */}
      <CartDrawer />
      <PaymentModal />
      <TrackSelectorModal />

      {/* Conditional Navbar & Footer for Admin Panel vs Portal */}
      {!isAdmin && <Navbar />}

      <div className="flex-1">
        {['notes', 'note-detail', 'ncert', 'current-affairs', 'pyqs', 'store', 'test-series', 'community', 'study-materials', 'sell-notes', 'profile', 'ai-tools', 'classes', 'become-mentor', 'careers', 'mentor-dashboard', 'support', 'login', 'signup'].includes(currentPage) && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <button
              onClick={() => goBack()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold shadow-2xs transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>
        )}
        {renderCurrentPage()}
      </div>

      {!isAdmin && <Footer />}

    </div>
  );
}
