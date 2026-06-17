"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { LoginForm } from '@/components/auth/login-form';
import { Sidebar } from '@/components/layout/sidebar';
import { Navbar } from '@/components/layout/navbar';
import { Overview } from '@/components/dashboard/overview';
import { KanbanBoard } from '@/components/tasks/kanban-board';
import { AttendanceTable } from '@/components/attendance/attendance-table';
import { TrainingCard } from '@/components/trainings/training-card';
import { CertificateCard } from '@/components/certificates/certificate-card';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { PerformanceCharts } from '@/components/dashboard/charts';
import { SettingsModule } from '@/components/dashboard/settings';
import { OnboardingModule } from '@/components/onboarding/onboarding-module';
import { DocumentStudio } from '@/components/documents/document-studio';
import { PayrollModule } from '@/components/payroll/payroll-module';
import { OrgModule } from '@/components/organization/org-module';

export default function DashboardHome() {
  const { profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 dark:border-slate-800 dark:border-t-blue-500"></div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Syncing workspace credentials...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <LoginForm />;
  }

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview />;
      case 'tasks':
        return <KanbanBoard />;
      case 'attendance':
        return <AttendanceTable />;
      case 'trainings':
        return <TrainingCard />;
      case 'certificates':
        return <CertificateCard />;
      case 'documents':
        return <DocumentStudio />;
      case 'payroll':
        return <PayrollModule />;
      case 'chat':
        return <ChatSidebar />;
      case 'onboarding':
        return <OnboardingModule />;
      case 'reports':
        return <PerformanceCharts />;
      case 'organization':
        return <OrgModule />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Sidebar block */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main deck frame */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar block */}
        <Navbar />

        {/* Content canvas viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            {renderActiveTabContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
