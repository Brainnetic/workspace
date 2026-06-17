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
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  CheckSquare, 
  Clock, 
  BookOpen, 
  Award,
  ArrowUpRight,
  TrendingUp,
  AwardIcon,
  CheckCircle2
} from 'lucide-react';

export const Overview: React.FC = () => {
  const { profile } = useAuth();

  const performanceData = [
    { name: 'Mon', completed: 2, incoming: 4 },
    { name: 'Tue', completed: 5, incoming: 3 },
    { name: 'Wed', completed: 6, incoming: 5 },
    { name: 'Thu', completed: 4, incoming: 2 },
    { name: 'Fri', completed: 8, incoming: 6 },
  ];

  const attendanceData = [
    { name: 'Week 1', present: 95, target: 100 },
    { name: 'Week 2', present: 98, target: 100 },
    { name: 'Week 3', present: 92, target: 100 },
    { name: 'Week 4', present: 100, target: 100 },
  ];

  // Announcements
  const announcements = [
    { id: 1, tag: 'URGENT', title: 'Performance Appraisal Forms Draft', text: 'All department managers must approve training completions by Friday afternoon.', date: 'Today' },
    { id: 2, tag: 'INNOVATION', title: 'Code Review Standards Sync', text: 'Standardizing next.js template patterns across our core engineering sprints.', date: 'Yesterday' },
    { id: 3, tag: 'MEMBERS', title: 'Welcome Q2 Interns Cohort', text: 'Introducing 15 talented individuals joining across PM and Full Stack tracks.', date: '3 days ago' },
  ];

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold Tracking-tight text-slate-800 dark:text-slate-100">
            Welcome back, {profile.displayName || 'Team Member'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {profile.role === 'ADMIN' ? 'Full operational portal admin view active.' : profile.role === 'MANAGER' ? 'Engineering & Design sprint managers active.' : 'Track your personal tasks, attendance, and learning modules.'}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Sprint Tasks</span>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 p-2 text-blue-600 dark:text-blue-400">
              <CheckSquare className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">12 Active</h3>
            <p className="mt-1 flex items-center text-xs text-green-600 font-medium">
              <TrendingUp className="mr-1 h-3.5 w-3.5" />
              <span>4 Completed today</span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Attendance Rate</span>
            <div className="rounded-lg bg-teal-50 dark:bg-teal-950/40 p-2 text-teal-600 dark:text-teal-400">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">96.8%</h3>
            <p className="mt-1 flex items-center text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Average clock-in 08:55 AM</span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Trainings</span>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 p-2 text-amber-600 dark:text-amber-400">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">3 Courses</h3>
            <p className="mt-1 flex items-center text-xs text-blue-600 font-medium">
              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
              <span>85% average progress</span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Credentials</span>
            <div className="rounded-lg bg-purple-50 dark:bg-purple-950/40 p-2 text-purple-600 dark:text-purple-400">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">4 Certificates</h3>
            <p className="mt-1 flex items-center text-xs text-purple-600 font-medium">
              <span>2 Badges awarded</span>
            </p>
          </div>
        </div>
      </div>

      {/* Visual Charts Layout using D3 / Recharts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recharts Performance Area Chart */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Team Sprints Productivity</h4>
              <p className="text-xs text-slate-400">Interactive completed vs incoming tasks analytics</p>
            </div>
          </div>
          <div className="h-80 w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgb(226, 232, 240)" className="dark:hidden" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="completed" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCompleted)" name="Completed Sprint Tasks" />
                <Area type="monotone" dataKey="incoming" stroke="#94a3b8" strokeWidth={1.5} fill="none" name="Incoming System Requests" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Announcements/Broadcasts */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Workspace Broadcasts</h4>
              <p className="text-xs text-slate-400">Latest company bulletins & announcements</p>
            </div>
            
            <div className="space-y-4">
              {announcements.map((ann) => (
                <div key={ann.id} className="rounded-lg bg-slate-50 p-3 text-slate-700 hover:bg-slate-100/70 transition dark:bg-slate-800/40 dark:text-slate-300">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide ${
                      ann.tag === 'URGENT' ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' :
                      ann.tag === 'INNOVATION' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400' :
                      'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}>
                      {ann.tag}
                    </span>
                    <span className="text-[10px] text-slate-400">{ann.date}</span>
                  </div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{ann.title}</h5>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {ann.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button className="mt-5 flex w-full items-center justify-center rounded-lg border border-slate-200 py-2 text-xs font-semibold hover:bg-slate-50 transition text-slate-600 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-300">
            View Bulletin Board
          </button>
        </div>
      </div>

      {/* Attendance distribution Bar Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">Attendance Percentage Distribution</h4>
        <div className="h-48 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="present" fill="#0d9488" radius={[4, 4, 0, 0]} name="Present Score %" />
              <Bar dataKey="target" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Corporate Target" opacity={0.3} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
