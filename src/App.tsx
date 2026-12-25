import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AiAssistant } from './components/AiAssistant';
import { HomePage } from './pages/HomePage';
import { AllSchemesPage } from './pages/AllSchemesPage';
import { SchemeFinderPage } from './pages/SchemeFinderPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { SchemeDetailsPage } from './pages/SchemeDetailsPage';
import { EligibilityCheckerPage } from './pages/EligibilityCheckerPage';
import { DocumentChecklistPage } from './pages/DocumentChecklistPage';
import { ApplicationGuidancePage } from './pages/ApplicationGuidancePage';
import { CitizenDashboardPage } from './pages/CitizenDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';

function AppShell() {
  const { route } = useApp();

  if (route.page === 'admin') {
    return <AdminDashboardPage />;
  }

  if (route.page === 'auth') {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'all-schemes':
        return <AllSchemesPage />;
      case 'finder':
        return <SchemeFinderPage />;
      case 'recommendations':
        return <RecommendationsPage />;
      case 'scheme-details':
        return <SchemeDetailsPage />;
      case 'eligibility':
        return <EligibilityCheckerPage />;
      case 'documents':
        return <DocumentChecklistPage />;
      case 'guidance':
        return <ApplicationGuidancePage />;
      case 'dashboard':
        return <CitizenDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-subtle dark:bg-dark-surface-subtle text-on-surface dark:text-dark-on-surface">
      <Header variant={route.page === 'dashboard' ? 'citizen' : 'default'} />
      <div className="flex-1">{renderPage()}</div>
      <Footer variant={route.page === 'home' ? 'full' : 'compact'} />
      <AiAssistant />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
