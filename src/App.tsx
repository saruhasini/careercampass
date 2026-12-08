import React, { useState } from 'react';
import { Loader2, Compass } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { CareerExplorerPage } from './pages/CareerExplorerPage';
import { CompanyExplorerPage } from './pages/CompanyExplorerPage';
import { JobsPage } from './pages/JobsPage';
import { InternshipsPage } from './pages/InternshipsPage';
import { SkillAssessmentPage } from './pages/SkillAssessmentPage';
import { ResumeBuilderPage } from './pages/ResumeBuilderPage';
import { InterviewPrepPage } from './pages/InterviewPrepPage';
import { LearningHubPage } from './pages/LearningHubPage';
import { CareerRoadmapPage } from './pages/CareerRoadmapPage';
import { SearchHistoryPage } from './pages/SearchHistoryPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppShell: React.FC = () => {
  const { route, user, loading, toast } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#080b1d] text-white gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        <p className="text-sm font-medium text-slate-300">Loading CAREER COMPASS...</p>
      </div>
    );
  }

  const renderPage = () => {
    switch (route) {
      case 'landing':
        return <LandingPage />;
      case 'auth':
        return <AuthPage />;
      case 'dashboard':
        return user ? <StudentDashboard /> : <AuthPage />;
      case 'careers':
        return <CareerExplorerPage />;
      case 'companies':
        return <CompanyExplorerPage />;
      case 'jobs':
        return <JobsPage />;
      case 'internships':
        return <InternshipsPage />;
      case 'assessments':
        return <SkillAssessmentPage />;
      case 'resume':
        return <ResumeBuilderPage />;
      case 'interview':
        return <InterviewPrepPage />;
      case 'learning':
        return <LearningHubPage />;
      case 'roadmap':
        return <CareerRoadmapPage />;
      case 'history':
        return user ? <SearchHistoryPage /> : <AuthPage />;
      case 'profile':
        return user ? <ProfileSettingsPage /> : <AuthPage />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <LandingPage />;
    }
  };

  const showSidebar = Boolean(user) && route !== 'landing' && route !== 'auth';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080b1d] text-slate-900 dark:text-slate-100">
      <Navbar
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex-1 flex">
        {showSidebar && (
          <Sidebar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
        )}
        <main
          className={`flex-1 min-w-0 ${
            route === 'landing' ? '' : 'max-w-7xl mx-auto w-full px-4 sm:px-6 py-7'
          }`}
        >
          {renderPage()}
        </main>
      </div>

      <Footer />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#0e1435] text-white border border-cyan-400/40 shadow-2xl flex items-center gap-2 text-xs font-bold animate-slide-up">
          <Compass className="w-4 h-4 text-cyan-300 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
