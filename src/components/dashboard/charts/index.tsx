"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Download, 
  FileSpreadsheet, 
  FileCheck, 
  Calendar,
  Layers,
  Award,
  Filter,
  CheckCircle,
  Clock
} from 'lucide-react';

export const PerformanceCharts: React.FC = () => {
  const { profile } = useAuth();
  const [reportType, setReportType] = useState('SPRINTS');
  const [downloadMsg, setDownloadMsg] = useState('');

  if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MANAGER')) {
    return (
      <div className="p-8 text-center rounded-xl bg-white border border-slate-200 shadow-sm">
        <h3 className="text-red-600 font-bold mb-1">Access Restricted</h3>
        <p className="text-xs text-slate-500">Only ADMIN or MANAGER roles can compile and generate enterprise productivity audit reports.</p>
      </div>
    );
  }

  // Sprints breakdown
  const sprintData = [
    { department: 'Engineering', completed: 24, active: 10, backlogs: 3 },
    { department: 'Design', completed: 15, active: 6, backlogs: 2 },
    { department: 'Marketing', completed: 18, active: 4, backlogs: 0 },
    { department: 'QA Testing', completed: 22, active: 5, backlogs: 1 },
  ];

  // Learning completion breakdown
  const learningScope = [
    { name: 'HIPAA Shield Security', completed: 35, failed: 2 },
    { name: 'Agile Foundations', completed: 28, failed: 1 },
    { name: 'NextJS Core Mechanics', completed: 24, failed: 5 }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  const handleDownload = (format: 'PDF' | 'CSV') => {
    setDownloadMsg(`Compiling Q2 metrics... Exporting verified talent data to Cyberbuds_Report_${Date.now()}.${format === 'PDF' ? 'pdf' : 'csv'}`);
    setTimeout(() => {
      setDownloadMsg('');
    }, 4500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Enterprise Reports</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Generate printable checklists of completed trainings, attendance scorecards, and task sprint velocities.
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => handleDownload('PDF')}
            className="flex items-center space-x-1 border border-slate-250 bg-white px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={() => handleDownload('CSV')}
            className="flex items-center space-x-1 bg-blue-600 px-4 py-2 rounded-lg text-xs font-semibold text-white hover:bg-blue-700 transition shadow-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {downloadMsg && (
        <div className="p-3 bg-blue-50/50 text-xs font-semibold text-blue-800 border-l-4 border-blue-500 animate-pulse rounded dark:bg-blue-950/30 dark:text-blue-400">
          {downloadMsg}
        </div>
      )}

      {/* Grid Filters */}
      <div className="flex items-center space-x-2 rounded-lg bg-slate-100/60 p-1.5 w-fit dark:bg-slate-800/40">
        <button
          onClick={() => setReportType('SPRINTS')}
          className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${reportType === 'SPRINTS' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-50' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
        >
          SPRINTS METRICS
        </button>
        <button
          onClick={() => setReportType('LEARNING')}
          className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${reportType === 'LEARNING' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-50' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'}`}
        >
          ACADEMIC COMPLETIONS
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Core Charts */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">
            {reportType === 'SPRINTS' ? 'Sprint Velocities by Operations Department' : 'Accredited Compliance Passes'}
          </h4>

          <div className="h-80 w-full font-mono text-xs">
            {reportType === 'SPRINTS' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sprintData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" fill="#10b981" stackId="a" name="Completed Tasks" />
                  <Bar dataKey="active" fill="#3b82f6" stackId="a" name="Active Sprints" />
                  <Bar dataKey="backlogs" fill="#ef4444" name="Backlogs" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={learningScope} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={140} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" fill="#10b981" name="Completed Passes" />
                  <Bar dataKey="failed" fill="#ef4444" name="Retakes Required" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Dynamic Division metrics panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">Audit Score Overview</h4>
            <p className="text-xs text-slate-400 mb-4">Daily summaries of core compliance metrics</p>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-lg dark:bg-slate-800/40">
                <span className="flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <CheckCircle className="mr-2 h-4.5 w-4.5 text-green-600" />
                  <span>Avg Task Duration</span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">4.2 Sprints</span>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-lg dark:bg-slate-800/40">
                <span className="flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Clock className="mr-2 h-4.5 w-4.5 text-blue-600" />
                  <span>Clock Compliance rate</span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">97.8%</span>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-lg dark:bg-slate-800/40">
                <span className="flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Award className="mr-2 h-4.5 w-4.5 text-yellow-600" />
                  <span>Passing training rate</span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">94.5%</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 mt-5 dark:border-slate-800">
            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              * Reports update dynamically as team members clock stamps and complete learning checkpoints in real-time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
