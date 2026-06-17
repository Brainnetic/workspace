"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { Check, ClipboardList, Shield, Server, FileLock } from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const { profile, updateProfileDetails, isDemo } = useAuth();
  const [name, setName] = useState(profile?.displayName || '');
  const [dept, setDept] = useState(profile?.department || 'Engineering');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [success, setSuccess] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    await updateProfileDetails(name, dept, phone);
    setSuccess('Corporate profile settings saved successfully.');
    setTimeout(() => {
      setSuccess('');
    }, 4000);
  };

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Profile & Configuration</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Sync metadata elements, contact information and test sandbox environment variable.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Settings form */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900	">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">Edit Demographic Details</h4>
          
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Corporate Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Corporate Division</label>
                <select
                  value={dept}
                  onChange={e => setDept(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="Engineering">ENGINEERING AND ARCHITECTURE</option>
                  <option value="Human Resources">HUMAN RESOURCES DIVISION</option>
                  <option value="Design">PRODUCT DEVELOPMENT & DESIGN</option>
                  <option value="Quality Assurance">QUALITY ASSURANCE RUNTIME</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 019-2834"
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Corporate Registry Mail</label>
                <input
                  type="email"
                  disabled
                  value={profile.email || 'no-email@cyberbuds.in'}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-400 focus:outline-none cursor-not-allowed dark:border-slate-800 dark:bg-slate-800 dark:text-slate-500"
                />
              </div>
            </div>

            {success && (
              <div className="p-3 bg-emerald-50 text-xs font-bold text-emerald-800 rounded dark:bg-emerald-950/30 dark:text-emerald-400">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition"
            >
              Save Profile Changes
            </button>
          </form>
        </div>

        {/* Secure Ledger details */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">Credentials Ledger Status</h4>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3 text-xs leading-normal text-slate-600 dark:text-slate-400">
                <Shield className="mt-0.5 h-4 w-4 text-blue-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Zero-Trust Firewalls Active</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Attribute filters block shadow writes on HIPAA entities.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-xs leading-normal text-slate-600 dark:text-slate-400">
                <Server className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Firebase Synchronization</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Database path listens directly to cloud enterprise clusters.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-xs leading-normal text-slate-600 dark:text-slate-400">
                <FileLock className="mt-0.5 h-4 w-4 text-amber-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Academics Completion Rig</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Accredited certs are catalogued with secure verification hashes.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-6 text-center text-[10px] text-slate-400 dark:border-slate-800">
            Node Version: v20.12 | Sandbox active
          </div>
        </div>
      </div>
    </div>
  );
};
