"use client";

import React from 'react';
import { useAuth } from '@/context/auth-context';
import { useOrganization } from '@/context/organization-context';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  CalendarCheck, 
  GraduationCap, 
  Award, 
  MessageSquare, 
  LineChart, 
  Settings,
  ShieldPlus,
  Users,
  FileText,
  Coins,
  Building2
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { profile } = useAuth();
  const { orgData } = useOrganization();

  if (!profile) return null;

  const menuItems = [
    { id: 'overview', name: 'Overview', icon: LayoutDashboard, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'tasks', name: 'Tasks Board', icon: KanbanSquare, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'attendance', name: 'Attendance', icon: CalendarCheck, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'trainings', name: 'Trainings', icon: GraduationCap, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'certificates', name: 'Certificates', icon: Award, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'documents', name: 'HR Document Studio', icon: FileText, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'payroll', name: 'Payroll & Salary', icon: Coins, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'chat', name: 'Team Chat', icon: MessageSquare, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'onboarding', name: 'Onboarding', icon: Users, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'reports', name: 'Reports', icon: LineChart, roles: ['ADMIN', 'MANAGER'] },
    { id: 'organization', name: 'Company Profile', icon: Building2, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'settings', name: 'Settings', icon: Settings, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
  ];

  const visibleItems = menuItems.filter(item => item.roles.includes(profile.role));

  return (
    <aside className="w-64 border-r border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between h-full max-h-screen overflow-hidden">
      <div className="flex-1 py-6 px-4 overflow-y-auto min-h-0 scrollbar-thin">
        <div className="flex items-center space-x-3 px-3 mb-8">
          {orgData.branding.logoUrl ? (
            <img 
              src={orgData.branding.logoUrl} 
              alt="Logo" 
              className="h-10 w-10 object-contain rounded-xl bg-slate-50/50 p-1 border border-slate-100 dark:border-slate-800 dark:bg-slate-950/20" 
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-lg shadow-sm">
              {(orgData.companyName || "Cyberbuds").charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <span className="font-bold text-base text-slate-800 dark:text-slate-100 block tracking-tight truncate max-w-[140px]">
              {orgData.companyName || "Cyberbuds"}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">
              Management Portal
            </span>
          </div>
        </div>

        <nav className="space-y-1.5">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center space-x-3 rounded-lg px-3-5 py-3 text-sm font-semibold transition ${
                  isActive 
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-100/30' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/55 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
            <Users className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Workspace Active</p>
            <p className="text-[10px] text-slate-400">All channels syncing</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
