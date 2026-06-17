"use client";

import React, { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { useOrganization } from '@/context/organization-context';
import { OrganizationProfile, PublicHoliday } from '@/types/organization.types';
import { 
  Building2, 
  Palette, 
  FileSignature, 
  Clock, 
  ShieldAlert, 
  Mail, 
  FileUp, 
  Save, 
  Trash2, 
  Plus, 
  Globe, 
  Briefcase, 
  Check, 
  Lock, 
  Fingerprint, 
  Info, 
  Link2, 
  Calendar,
  Sparkles,
  FileText,
  BadgeAlert,
  Sliders,
  Award
} from 'lucide-react';

export const OrgModule: React.FC = () => {
  const { profile } = useAuth();
  const { orgData, loading, saveOrganizationData, isDefault } = useOrganization();

  // Tab State
  const [activeTab, setActiveTab] = useState<'profile' | 'branding' | 'hr' | 'attendance' | 'leave' | 'documents' | 'email'>('profile');

  // Role Checks
  const isAdmin = profile?.role === 'ADMIN';
  const isManager = profile?.role === 'MANAGER';
  const isStaff = profile?.role === 'EMPLOYEE' || profile?.role === 'INTERN';
  const isReadOnly = !isAdmin; // Only Admin can save. Manager is View Only. Staff is view profile only.

  // Editable Form Copy
  const [formData, setFormData] = useState<OrganizationProfile>({ ...orgData });
  const [saveStatus, setSaveStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Sync state if loading completes or backend data updates
  React.useEffect(() => {
    if (orgData) {
      setFormData({ ...orgData });
    }
  }, [orgData]);

  // Handle generic text updates
  const handleTextChange = (section: string | null, field: string, value: any) => {
    if (isReadOnly) return;
    setSaveStatus(null);
    if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...(prev as any)[section],
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  // Safe file reader (Base64) helper for logos / signatures
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, section: string, field: string) => {
    if (isReadOnly) return;
    setSaveStatus(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setSaveStatus({ success: false, message: "File exceeds 2MB limit. Please compress signature or seal image." });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (section) {
        setFormData(prev => ({
          ...prev,
          [section]: {
            ...(prev as any)[section],
            [field]: base64String
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [field]: base64String
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Holiday Helpers
  const [newHoliday, setNewHoliday] = useState<PublicHoliday>({ name: '', date: '' });
  const addHoliday = () => {
    if (isReadOnly) return;
    if (!newHoliday.name || !newHoliday.date) return;
    
    const updatedHolidays = [...formData.attendance.publicHolidays, newHoliday];
    handleTextChange('attendance', 'publicHolidays', updatedHolidays);
    setNewHoliday({ name: '', date: '' });
  };

  const removeHoliday = (idx: number) => {
    if (isReadOnly) return;
    const updatedHolidays = formData.attendance.publicHolidays.filter((_, i) => i !== idx);
    handleTextChange('attendance', 'publicHolidays', updatedHolidays);
  };

  // Toggle Off Days Array
  const toggleOffDay = (day: string) => {
    if (isReadOnly) return;
    const currentOffs = formData.attendance.weeklyOffDays || [];
    const updatedOffs = currentOffs.includes(day)
      ? currentOffs.filter(d => d !== day)
      : [...currentOffs, day];
    handleTextChange('attendance', 'weeklyOffDays', updatedOffs);
  };

  // Toggle Working Days Array
  const toggleWorkingDay = (day: string) => {
    if (isReadOnly) return;
    const currentDays = formData.details.workingDays || [];
    const updatedDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];
    handleTextChange('details', 'workingDays', updatedDays);
  };

  // Onboarding Checklist list triggers
  const [newDocName, setNewDocName] = useState('');
  const addRequiredDoc = () => {
    if (isReadOnly || !newDocName) return;
    const updated = [...formData.onboarding.requiredDocuments, newDocName];
    handleTextChange('onboarding', 'requiredDocuments', updated);
    setNewDocName('');
  };

  const removeRequiredDoc = (idx: number) => {
    if (isReadOnly) return;
    const updated = formData.onboarding.requiredDocuments.filter((_, i) => i !== idx);
    handleTextChange('onboarding', 'requiredDocuments', updated);
  };

  const [newAckName, setNewAckName] = useState('');
  const addRequiredAck = () => {
    if (isReadOnly || !newAckName) return;
    const updated = [...formData.onboarding.mandatoryAcknowledgements, newAckName];
    handleTextChange('onboarding', 'mandatoryAcknowledgements', updated);
    setNewAckName('');
  };

  const removeRequiredAck = (idx: number) => {
    if (isReadOnly) return;
    const updated = formData.onboarding.mandatoryAcknowledgements.filter((_, i) => i !== idx);
    handleTextChange('onboarding', 'mandatoryAcknowledgements', updated);
  };

  // Save execution
  const saveAllChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    
    setSaveStatus(null);
    try {
      await saveOrganizationData(formData);
      setSaveStatus({ success: true, message: "Corporate settings applied successfully. Configured attributes are synchronized in the real-time pipeline." });
    } catch (e: any) {
      setSaveStatus({ success: false, message: `Update rejected: ${e.message || 'Database error occurred'}` });
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center space-y-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 dark:border-slate-800"></div>
          <p className="text-xs text-slate-500">Querying corporate configurations...</p>
        </div>
      </div>
    );
  }

  // If user is Staff (EMPLOYEE or INTERN), they can ONLY see the profile view
  const visibleTabs = [
    { id: 'profile', name: 'Profile Details', icon: Building2, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE', 'INTERN'] },
    { id: 'branding', name: 'Branding', icon: Palette, roles: ['ADMIN', 'MANAGER'] },
    { id: 'hr', name: 'HR Formats', icon: Sliders, roles: ['ADMIN', 'MANAGER'] },
    { id: 'attendance', name: 'Attendance Rules', icon: Clock, roles: ['ADMIN', 'MANAGER'] },
    { id: 'leave', name: 'Leave Policy', icon: FileText, roles: ['ADMIN', 'MANAGER'] },
    { id: 'documents', name: 'Sign & Seals', icon: FileSignature, roles: ['ADMIN', 'MANAGER'] },
    { id: 'email', name: 'Email Templates', icon: Mail, roles: ['ADMIN', 'MANAGER'] },
  ] as const;

  const currentVisibleTabs = visibleTabs.filter(t => t.roles.includes(profile?.role || ''));

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION WITH INTEGRATED BRANDING SUMMARY */}
      <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm">
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07]">
          {/* Subtle logo/background pattern */}
          <div className="absolute -right-12 -top-12 text-slate-900 dark:text-white transform rotate-12 scale-150">
            <Building2 className="h-64 w-64" />
          </div>
        </div>

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div 
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-white font-extrabold text-3xl shadow-md border"
              style={{ 
                backgroundColor: formData.branding.primaryColor || '#2563eb',
                borderColor: formData.branding.secondaryColor || '#1e293b' 
              }}
            >
              {formData.companyName ? formData.companyName.charAt(0) : 'C'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <h1 className="text-2xl font-black font-sans tracking-tight">{formData.companyName || "Organization Profile"}</h1>
                {isDefault && (
                  <span className="text-[10px] bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-0.5 rounded-full font-bold font-mono uppercase tracking-wide">
                    Default template
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formData.tagline || "Autonomous organization controller panel"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-mono">
              <span className="text-slate-400">Industry:</span> <strong className="text-slate-700 dark:text-slate-300">{formData.details.industryType}</strong>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-mono">
              <span className="text-slate-400">Size:</span> <strong className="text-slate-700 dark:text-slate-300">{formData.details.companySize}</strong>
            </div>
          </div>
        </div>

        {/* Access Restriction Banner */}
        {isReadOnly && (
          <div className="mt-6 flex items-start space-x-2.5 bg-blue-50/50 dark:bg-slate-950/40 border border-blue-150 rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-400">
            <Info className="h-4.5 w-4.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-850 dark:text-slate-200">
                {isManager ? "Supervisor Portal Mode (View Only)" : "Employee View Lounge"}
              </p>
              <p className="text-[11px]">
                {isManager 
                  ? "As a Manager, you are granted complete visibility of organizational policies, credentials layouts, and attendance margins. Modifications require Client Administrator clearance."
                  : "You are browsing the unified corporate board profile. Personal credentials and onboarding templates are automatically loaded from these parameters."
                }
              </p>
            </div>
          </div>
        )}
      </div>

      {/* CORE WORKSPACE CONTENT - GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* NAVIGATION SIDEBAR RAIL */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <p className="text-[10px] font-black font-mono tracking-widest text-slate-400 uppercase pb-2 pl-3">Syllabus Domains</p>
          {currentVisibleTabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id);
                  setSaveStatus(null);
                }}
                className={`w-full flex items-center space-x-3 rounded-xl px-4 py-3 text-xs font-bold transition-all text-left ${
                  isActive 
                    ? 'bg-blue-600 text-white font-extrabold shadow-md' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-950 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{t.name}</span>
              </button>
            );
          })}

          {/* Locked indicators for normal users */}
          {isStaff && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 px-3 space-y-2">
              <span className="text-[10px] font-bold font-mono uppercase text-red-400 flex items-center space-x-1.5">
                <Lock className="h-3 w-3" />
                <span>Configuration locked</span>
              </span>
              <p className="text-[9.5px] text-slate-400 leading-normal">
                Other core templates, SMTP paths, and signature keys are locked. Ask HR for profile updates.
              </p>
            </div>
          )}
        </div>

        {/* WORKSPACE DETAILED WORKSPACE CANVAS */}
        <div className="lg:col-span-9">
          <form onSubmit={saveAllChanges} className="space-y-6">

            {saveStatus && (
              <div id="save-status-toast" className={`p-4 border rounded-xl flex items-start space-x-3 text-xs ${
                saveStatus.success 
                  ? 'bg-emerald-50 border-emerald-250 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-400' 
                  : 'bg-red-50 border-red-250 text-red-800 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400'
              }`}>
                {saveStatus.success ? <Check className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" /> : <ShieldAlert className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />}
                <p className="font-medium">{saveStatus.message}</p>
              </div>
            )}

            {/* ============== TAB 1: PROFILE DETAILS ============== */}
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Company & Organization Information</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Define core identifiers, regulatory credentials, and coordinates.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5 focus-within:ring-2 focus-within:ring-blue-500/10 rounded-lg">
                    <label className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Company Display Name</label>
                    <input 
                      type="text" 
                      value={formData.companyName}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange(null, 'companyName', e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Legal Registered Name</label>
                    <input 
                      type="text" 
                      value={formData.legalName}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange(null, 'legalName', e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Tagline / Mission Motto</label>
                    <input 
                      type="text" 
                      value={formData.tagline}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange(null, 'tagline', e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Corporate Website URL</label>
                    <input 
                      type="url" 
                      value={formData.websiteUrl}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange(null, 'websiteUrl', e.target.value)}
                      placeholder="https://example.com"
                      className="w-full text-xs font-semibold px-3 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black font-mono tracking-wider text-slate-400 uppercase">Primary Email Address</label>
                    <input 
                      type="email" 
                      value={formData.emailAddress}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange(null, 'emailAddress', e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black font-mono tracking-wider text-slate-400 uppercase">Contact No</label>
                      <input 
                        type="text" 
                        value={formData.contactNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange(null, 'contactNumber', e.target.value)}
                        className="w-full text-[11px] font-semibold px-2 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black font-mono tracking-wider text-slate-400 uppercase">Alternate No</label>
                      <input 
                        type="text" 
                        value={formData.alternateContactNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange(null, 'alternateContactNumber', e.target.value)}
                        className="w-full text-[11px] font-semibold px-2 py-2.5 border rounded-xl focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                  <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest mb-4">Tax & Regulatory Credentials</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black font-mono tracking-wider text-slate-400 uppercase">GST Number</label>
                      <input 
                        type="text" 
                        value={formData.gstNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange(null, 'gstNumber', e.target.value)}
                        className="w-full text-xs font-mono font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black font-mono tracking-wider text-slate-400 uppercase">PAN Number</label>
                      <input 
                        type="text" 
                        value={formData.panNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange(null, 'panNumber', e.target.value)}
                        className="w-full text-xs font-mono font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black font-mono tracking-wider text-slate-400 uppercase">CIN Number</label>
                      <input 
                        type="text" 
                        value={formData.cinNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange(null, 'cinNumber', e.target.value)}
                        className="w-full text-xs font-mono font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black font-mono tracking-wider text-slate-400 uppercase">Company Reg Number</label>
                      <input 
                        type="text" 
                        value={formData.companyRegistrationNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange(null, 'companyRegistrationNumber', e.target.value)}
                        className="w-full text-xs font-mono font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 dark:border-slate-800 pt-6">
                  {/* Address Section */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                      <Globe className="h-4 w-4" />
                      <span>Address Information</span>
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Address Line 1</label>
                        <input 
                          type="text"
                          value={formData.address.addressLine1}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('address', 'addressLine1', e.target.value)}
                          className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Address Line 2</label>
                        <input 
                          type="text"
                          value={formData.address.addressLine2}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('address', 'addressLine2', e.target.value)}
                          className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">City</label>
                          <input 
                            type="text"
                            value={formData.address.city}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('address', 'city', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">State</label>
                          <input 
                            type="text"
                            value={formData.address.state}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('address', 'state', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Country</label>
                          <input 
                            type="text"
                            value={formData.address.country}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('address', 'country', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Postal Code</label>
                          <input 
                            type="text"
                            value={formData.address.postalCode}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('address', 'postalCode', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Company Details */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                      <Briefcase className="h-4 w-4" />
                      <span>Corporate Details</span>
                    </h3>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Industry Type</label>
                          <input 
                            type="text"
                            value={formData.details.industryType}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('details', 'industryType', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Company Size</label>
                          <input 
                            type="text"
                            value={formData.details.companySize}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('details', 'companySize', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Founded Year</label>
                          <input 
                            type="text"
                            value={formData.details.foundedYear}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('details', 'foundedYear', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">TimeZone</label>
                          <input 
                            type="text"
                            value={formData.details.timeZone}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('details', 'timeZone', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">Official Currency</label>
                          <input 
                            type="text"
                            value={formData.details.currency}
                            disabled={isReadOnly}
                            onChange={(e) => handleTextChange('details', 'currency', e.target.value)}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black font-mono tracking-wider text-slate-400 uppercase">Office Working Days</label>
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => {
                            const isWorking = (formData.details.workingDays || []).includes(day);
                            return (
                              <button
                                type="button"
                                key={day}
                                disabled={isReadOnly}
                                onClick={() => toggleWorkingDay(day)}
                                className={`text-[10px] font-extrabold px-2 py-1 rounded-lg border transition ${
                                  isWorking 
                                    ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-slate-850 dark:text-blue-400 dark:border-blue-900' 
                                    : 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-950 dark:border-slate-850'
                                }`}
                              >
                                {day.substring(0, 3)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
                  <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                    <Link2 className="h-4 w-4 animate-spin-slow" />
                    <span>Company Social Channels</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">LinkedIn Corporation</label>
                      <input 
                        type="url"
                        value={formData.socialLinks.linkedin}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('socialLinks', 'linkedin', e.target.value)}
                        placeholder="https://linkedin.com/company/..."
                        className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">Twitter / X Hub</label>
                      <input 
                        type="url"
                        value={formData.socialLinks.twitterX}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('socialLinks', 'twitterX', e.target.value)}
                        placeholder="https://x.com/..."
                        className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">Instagram</label>
                      <input 
                        type="url"
                        value={formData.socialLinks.instagram}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('socialLinks', 'instagram', e.target.value)}
                        placeholder="https://instagram.com/..."
                        className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Apply Company Profile Changes</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 2: BRANDING SETTINGS ============== */}
            {activeTab === 'branding' && !isStaff && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <Palette className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Dynamic Branding & Visual Setup</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Customize corporate brand palettes, official badges, and portals headers.</p>
                </div>

                {/* Color pickers */}
                <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                  <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                    <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
                    <span>Interactive Theme Color Palette</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
                      <input 
                        type="color" 
                        value={formData.branding.primaryColor}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('branding', 'primaryColor', e.target.value)}
                        className="h-10 w-10 border rounded cursor-pointer"
                      />
                      <div className="text-xs">
                        <span className="block font-bold">Primary Brand</span>
                        <span className="font-mono text-[10px] text-slate-400">{formData.branding.primaryColor}</span>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
                      <input 
                        type="color" 
                        value={formData.branding.secondaryColor}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('branding', 'secondaryColor', e.target.value)}
                        className="h-10 w-10 border rounded cursor-pointer"
                      />
                      <div className="text-xs">
                        <span className="block font-bold">Secondary Accent</span>
                        <span className="font-mono text-[10px] text-slate-400">{formData.branding.secondaryColor}</span>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
                      <input 
                        type="color" 
                        value={formData.branding.accentColor}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('branding', 'accentColor', e.target.value)}
                        className="h-10 w-10 border rounded cursor-pointer"
                      />
                      <div className="text-xs">
                        <span className="block font-bold">Accent Highlight</span>
                        <span className="font-mono text-[10px] text-slate-400">{formData.branding.accentColor}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Corporate Logos and Icons */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Brand Logos & Icons</h3>
                    
                    <div className="space-y-4">
                      {/* Company Logo Upload */}
                      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Default Corporate Logo</span>
                        
                        <div className="flex items-center space-x-3">
                          <img 
                            src={formData.branding.logoUrl || "https://api.dicebear.com/7.x/initials/svg?seed=CB"} 
                            alt="Brand Logo" 
                            className="h-14 w-14 object-contain rounded-lg border bg-slate-50 p-1"
                          />
                          <div className="flex-1">
                            <input 
                              type="file" 
                              accept="image/*"
                              disabled={isReadOnly}
                              id="logo-uploader-input"
                              onChange={(e) => handleFileUpload(e, 'branding', 'logoUrl')}
                              className="hidden"
                            />
                            <label 
                              htmlFor={isReadOnly ? undefined : "logo-uploader-input"}
                              className={`inline-flex items-center space-x-1 border px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50'
                              }`}
                            >
                              <FileUp className="h-4 w-4" />
                              <span>Upload New Logo</span>
                            </label>
                            <span className="block text-[9px] text-slate-400 mt-1">Recommended size 200x200px (PNG, SVG, or JPEG). Max 2MB.</span>
                          </div>
                        </div>
                      </div>

                      {/* Email Header Logo */}
                      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Email Header Banner Logo</span>
                        
                        <div className="flex items-center space-x-3">
                          <img 
                            src={formData.branding.emailHeaderLogoUrl || "https://api.dicebear.com/7.x/initials/svg?seed=CB"} 
                            alt="Email Logo" 
                            className="h-12 w-32 object-contain rounded-lg border bg-slate-50 p-1"
                          />
                          <div className="flex-1">
                            <input 
                              type="file" 
                              accept="image/*"
                              disabled={isReadOnly}
                              id="email-logo-uploader-input"
                              onChange={(e) => handleFileUpload(e, 'branding', 'emailHeaderLogoUrl')}
                              className="hidden"
                            />
                            <label 
                              htmlFor={isReadOnly ? undefined : "email-logo-uploader-input"}
                              className={`inline-flex items-center space-x-1 border px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50'
                              }`}
                            >
                              <FileUp className="h-4 w-4" />
                              <span>Upload Header Logo</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Brand Banners */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Login & Portal Banners</h3>
                    
                    <div className="space-y-4">
                      {/* Login Page Banner */}
                      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Login Window Sidebar Banner</span>
                        
                        <div className="space-y-2">
                          <img 
                            src={formData.branding.loginBannerUrl} 
                            alt="Login Banner" 
                            className="h-20 w-full object-cover rounded-lg border bg-slate-50"
                          />
                          <input 
                            type="file" 
                            accept="image/*"
                            disabled={isReadOnly}
                            id="login-banner-uploader-input"
                            onChange={(e) => handleFileUpload(e, 'branding', 'loginBannerUrl')}
                            className="hidden"
                          />
                          <label 
                            htmlFor={isReadOnly ? undefined : "login-banner-uploader-input"}
                            className={`inline-flex items-center space-x-1 border px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                              isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50'
                            }`}
                          >
                            <FileUp className="h-4 w-4" />
                            <span>Upload Login Banner</span>
                          </label>
                        </div>
                      </div>

                      {/* Dashboard Banner */}
                      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Dashboard Canvas Header Banner</span>
                        
                        <div className="space-y-2">
                          <img 
                            src={formData.branding.dashboardBannerUrl} 
                            alt="Dashboard Banner" 
                            className="h-20 w-full object-cover rounded-lg border bg-slate-50"
                          />
                          <input 
                            type="file" 
                            accept="image/*"
                            disabled={isReadOnly}
                            id="dash-banner-uploader-input"
                            onChange={(e) => handleFileUpload(e, 'branding', 'dashboardBannerUrl')}
                            className="hidden"
                          />
                          <label 
                            htmlFor={isReadOnly ? undefined : "dash-banner-uploader-input"}
                            className={`inline-flex items-center space-x-1 border px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                              isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50'
                            }`}
                          >
                            <FileUp className="h-4 w-4" />
                            <span>Upload Core Banner</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Apply Brand Colors & Assets</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 3: HR CONFIGURATION ============== */}
            {activeTab === 'hr' && !isStaff && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <Fingerprint className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Accreditation & Registry Formats</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Configure string formats used to auto-generate identifiers when onboard processes occur.</p>
                </div>

                <div className="bg-blue-50/50 dark:bg-slate-950/40 border border-blue-150 p-4 rounded-xl text-xs flex space-x-2">
                  <Info className="h-4.5 w-4.5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-800 dark:text-slate-100">Formatting Variables Supported</span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Use <code className="bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded font-mono font-bold text-[10px]">{"{YEAR}"}</code> for full calendar year (e.g. 2026) and <code className="bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded font-mono font-bold text-[10px]">{"{NUMBER}"}</code> for automated incremental serial indices (e.g. 054).
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Internal ID Formats</h3>
                    
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Employee ID Format String</label>
                        <input 
                          type="text" 
                          value={formData.hrConfig.employeeIdFormat}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('hrConfig', 'employeeIdFormat', e.target.value)}
                          placeholder="EMP-{YEAR}-{NUMBER}"
                          className="w-full text-xs font-mono font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Intern ID Format String</label>
                        <input 
                          type="text" 
                          value={formData.hrConfig.internIdFormat}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('hrConfig', 'internIdFormat', e.target.value)}
                          placeholder="INT-{YEAR}-{NUMBER}"
                          className="w-full text-xs font-mono font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Official Document Reference Styles</h3>
                    
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Certificate Hash Format</label>
                        <input 
                          type="text" 
                          value={formData.hrConfig.certificateFormat}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('hrConfig', 'certificateFormat', e.target.value)}
                          placeholder="CERT-{YEAR}-{NUMBER}"
                          className="w-full text-xs font-mono font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Offer Letter Format Header</label>
                        <input 
                          type="text" 
                          value={formData.hrConfig.offerLetterFormat}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('hrConfig', 'offerLetterFormat', e.target.value)}
                          placeholder="OFR-{YEAR}-{NUMBER}"
                          className="w-full text-xs font-mono font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Experience Letter Format Ref</label>
                        <input 
                          type="text" 
                          value={formData.hrConfig.experienceLetterFormat}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('hrConfig', 'experienceLetterFormat', e.target.value)}
                          placeholder="EXP-{YEAR}-{NUMBER}"
                          className="w-full text-xs font-mono font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Lock In ID Standardizations</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 4: ATTENDANCE SETTINGS ============== */}
            {activeTab === 'attendance' && !isStaff && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Daily Attendance & Timings Registry</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Control daily clocks, grace windows, weekly offs, and corporate state holidays.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1">
                      <span>Office Clock Start</span>
                    </label>
                    <input 
                      type="time" 
                      value={formData.attendance.officeStartTime}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange('attendance', 'officeStartTime', e.target.value)}
                      className="w-full text-xs font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1">
                      <span>Office Clock End</span>
                    </label>
                    <input 
                      type="time" 
                      value={formData.attendance.officeEndTime}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange('attendance', 'officeEndTime', e.target.value)}
                      className="w-full text-xs font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Grace Buffer Period (Minutes)</label>
                    <input 
                      type="number" 
                      value={formData.attendance.gracePeriod}
                      disabled={isReadOnly}
                      onChange={(e) => handleTextChange('attendance', 'gracePeriod', Number(e.target.value))}
                      className="w-full text-xs font-bold px-3 py-2.5 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 dark:border-slate-800 pt-6">
                  {/* Weekly Off Days */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Weekly Holidays (Offs)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => {
                        const isOff = (formData.attendance.weeklyOffDays || []).includes(day);
                        return (
                          <button
                            type="button"
                            key={day}
                            disabled={isReadOnly}
                            onClick={() => toggleOffDay(day)}
                            className={`p-2.5 text-xs font-extrabold rounded-xl border transition text-center ${
                              isOff 
                                ? 'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900 shadow-sm font-black' 
                                : 'bg-slate-50 text-slate-400 border-slate-150 hover:bg-slate-100 dark:bg-slate-950 hover:dark:bg-slate-900 dark:border-slate-850'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Operational Half Day & Overtime rules explanations */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Rules Enforcement Policies</h3>
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Half Day Rules Policy</label>
                        <textarea 
                          value={formData.attendance.halfDayRules}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('attendance', 'halfDayRules', e.target.value)}
                          className="w-full text-xs font-medium p-3 border rounded-xl h-14 resize-none dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Overtime rules Policy</label>
                        <textarea 
                          value={formData.attendance.overtimeRules}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('attendance', 'overtimeRules', e.target.value)}
                          className="w-full text-xs font-medium p-3 border rounded-xl h-14 resize-none dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* State Public Holidays editable table list */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Public & State Holidays List</h3>
                      <p className="text-[10px] text-slate-400">These will be excluded from payroll clock penalties.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Add new holiday form inside Admin view */}
                    {!isReadOnly && (
                      <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-1.50 h-fit space-y-3">
                        <span className="block text-xs font-black font-mono text-slate-400 uppercase tracking-wider">Schedule State Off-day</span>
                        
                        <div className="space-y-2">
                          <input 
                            type="text" 
                            placeholder="Holiday occasion (e.g. Diwali Parade)"
                            value={newHoliday.name}
                            onChange={(e) => setNewHoliday(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-900 dark:border-slate-800"
                          />
                          <input 
                            type="date" 
                            value={newHoliday.date}
                            onChange={(e) => setNewHoliday(prev => ({ ...prev, date: e.target.value }))}
                            className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-900 dark:border-slate-800"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={addHoliday}
                          className="w-full inline-flex items-center justify-center space-x-1.5 bg-blue-600 text-white font-bold p-2 rounded-xl text-xs hover:bg-blue-700 transition"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Append Off-day</span>
                        </button>
                      </div>
                    )}

                    {/* Holiday visual lines list */}
                    <div className="space-y-2 max-h-[220px] overflow-y-auto">
                      {formData.attendance.publicHolidays.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No scheduled state off days configured.</p>
                      ) : (
                        formData.attendance.publicHolidays.map((hol, hidx) => (
                          <div 
                            key={hidx} 
                            className="bg-white dark:bg-slate-950 border border-slate-150 p-3 rounded-xl flex items-center justify-between text-xs dark:border-slate-850"
                          >
                            <div className="flex items-center space-x-2.5">
                              <Calendar className="h-4 w-4 text-indigo-500" />
                              <div>
                                <span className="block font-black text-slate-800 dark:text-slate-100">{hol.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{hol.date}</span>
                              </div>
                            </div>
                            
                            {!isReadOnly && (
                              <button
                                type="button"
                                onClick={() => removeHoliday(hidx)}
                                className="p-1 text-slate-400 hover:text-red-500 transition hover:bg-slate-50 dark:hover:bg-slate-900 rounded"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Commit Attendance Schedule</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 5: LEAVE SETTINGS ============== */}
            {activeTab === 'leave' && !isStaff && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Annual Leave Pools & Workflow Policies</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Control the standard quota limits of paid state leaves and configure approval routing paths.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Quota settings */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Paid Leave Accrual Pools (Days/Yr)</h3>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Annual Leave Size</label>
                        <input 
                          type="number"
                          value={formData.leave.annualLeaveCount}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('leave', 'annualLeaveCount', Number(e.target.value))}
                          className="w-full text-xs font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Sick Leave Size</label>
                        <input 
                          type="number"
                          value={formData.leave.sickLeaveCount}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('leave', 'sickLeaveCount', Number(e.target.value))}
                          className="w-full text-xs font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Casual Leave Size</label>
                        <input 
                          type="number"
                          value={formData.leave.casualLeaveCount}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('leave', 'casualLeaveCount', Number(e.target.value))}
                          className="w-full text-xs font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Maternity Allowance</label>
                        <input 
                          type="number"
                          value={formData.leave.maternityLeaveCount}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('leave', 'maternityLeaveCount', Number(e.target.value))}
                          className="w-full text-xs font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">Internship Leave Quota</label>
                        <input 
                          type="number"
                          value={formData.leave.internshipLeaveCount}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('leave', 'internshipLeaveCount', Number(e.target.value))}
                          className="w-full text-xs font-bold px-3 py-2 border rounded-xl dark:bg-slate-950 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Workflow routing selection */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Official Approval Workflows</h3>
                    
                    <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">Active Routing Policy</span>
                      
                      <div className="space-y-2">
                        {[
                          { val: 'Manager Approval', desc: 'Direct Department Supervisor reviews, authorizes or rejects leave requests.' },
                          { val: 'HR Approval', desc: 'Central HR Board evaluates, syncs with general corporate calendar.' },
                          { val: 'Multi-Level Approval', desc: 'Department Supervisor reviews first; then routes to HR desk for final seal.' }
                        ].map((wk) => {
                          const isActive = formData.leave.approvalWorkflow === wk.val;
                          return (
                            <button
                              type="button"
                              key={wk.val}
                              disabled={isReadOnly}
                              onClick={() => handleTextChange('leave', 'approvalWorkflow', wk.val as any)}
                              className={`w-full text-left p-3 rounded-xl border text-xs leading-normal transition flex items-start space-x-2.5 ${
                                isActive 
                                  ? 'bg-blue-50/50 border-blue-200 dark:bg-slate-950/40 dark:border-blue-900 text-blue-751 dark:text-blue-400 font-bold' 
                                  : 'bg-white border-slate-200 dark:bg-slate-905 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
                              }`}
                            >
                              <div className={`mt-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                isActive ? 'border-blue-600 bg-blue-600' : 'border-slate-400'
                              }`}>
                                {isActive && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                              </div>
                              <div>
                                <span className={`block font-extrabold ${isActive ? 'text-slate-800 dark:text-slate-100' : 'text-slate-655 font-semibold'}`}>{wk.val}</span>
                                <span className="block text-[10px] text-slate-400 mt-0.5">{wk.desc}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Release Leave Thresholds</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 6: DOCUMENT SETTINGS ============== */}
            {activeTab === 'documents' && !isStaff && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <FileSignature className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Company Seals & Signatory Audits</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Upload verified digital signatures, authorized director stamps and physical company seals used automatically in generated PDF/HTML release documents (offer letters, internship certificates, relieving documents, experience letters).</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Company Stamp/Seal */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between h-56">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-black font-mono tracking-widest text-slate-400 uppercase">OFFICIAL CORPORATE SEAL</span>
                      <p className="text-[10px] text-slate-400">Pasted in certificates margins.</p>
                    </div>

                    <div className="flex h-24 items-center justify-center rounded-lg border bg-slate-50/50 dark:bg-slate-950 p-2 overflow-hidden my-2">
                      <img 
                        src={formData.documents.companySealUrl || "https://api.dicebear.com/7.x/initials/svg?seed=SEAL"}
                        alt="Company Seal"
                        className="h-full object-contain"
                      />
                    </div>

                    <div className="pt-2">
                      <input 
                        type="file" 
                        accept="image/*"
                        disabled={isReadOnly}
                        id="document-seal-uploader"
                        onChange={(e) => handleFileUpload(e, 'documents', 'companySealUrl')}
                        className="hidden"
                      />
                      <label 
                        htmlFor={isReadOnly ? undefined : "document-seal-uploader"}
                        className={`w-full inline-flex items-center justify-center space-x-1.5 border px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50 dark:hover:bg-slate-950'
                        }`}
                      >
                        <FileUp className="h-4 w-4" />
                        <span>Upload Seal Stamp</span>
                      </label>
                    </div>
                  </div>

                  {/* HR Manager Signature */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between h-56">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-black font-mono tracking-widest text-slate-400 uppercase">HR AUTHORISED SIGNATURE</span>
                      <p className="text-[10px] text-slate-400">Enclosed in experience letters.</p>
                    </div>

                    <div className="flex h-24 items-center justify-center rounded-lg border bg-slate-50/50 dark:bg-slate-950 p-2 overflow-hidden my-2">
                      <img 
                        src={formData.documents.hrSignatureUrl || "https://api.dicebear.com/7.x/initials/svg?seed=HR"}
                        alt="HR Sig"
                        className="h-full object-contain"
                      />
                    </div>

                    <div className="pt-2">
                      <input 
                        type="file" 
                        accept="image/*"
                        disabled={isReadOnly}
                        id="document-hr-sig-uploader"
                        onChange={(e) => handleFileUpload(e, 'documents', 'hrSignatureUrl')}
                        className="hidden"
                      />
                      <label 
                        htmlFor={isReadOnly ? undefined : "document-hr-sig-uploader"}
                        className={`w-full inline-flex items-center justify-center space-x-1.5 border px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50 dark:hover:bg-slate-950'
                        }`}
                      >
                        <FileUp className="h-4 w-4" />
                        <span>Upload HR Signature</span>
                      </label>
                    </div>
                  </div>

                  {/* Managing Director Signature */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between h-56">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-black font-mono tracking-widest text-slate-400 uppercase">DIRECTOR SIGNATURE SEALS</span>
                      <p className="text-[10px] text-slate-400">Used in official Offer Letters.</p>
                    </div>

                    <div className="flex h-24 items-center justify-center rounded-lg border bg-slate-50/50 dark:bg-slate-950 p-2 overflow-hidden my-2">
                      <img 
                        src={formData.documents.directorSignatureUrl || "https://api.dicebear.com/7.x/initials/svg?seed=DIR"}
                        alt="Director Sig"
                        className="h-full object-contain"
                      />
                    </div>

                    <div className="pt-2">
                      <input 
                        type="file" 
                        accept="image/*"
                        disabled={isReadOnly}
                        id="document-dir-sig-uploader"
                        onChange={(e) => handleFileUpload(e, 'documents', 'directorSignatureUrl')}
                        className="hidden"
                      />
                      <label 
                        htmlFor={isReadOnly ? undefined : "document-dir-sig-uploader"}
                        className={`w-full inline-flex items-center justify-center space-x-1.5 border px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50 dark:hover:bg-slate-950'
                        }`}
                      >
                        <FileUp className="h-4 w-4" />
                        <span>Upload Director Stamp</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Additional list builder for onboarding checklists */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-6">
                  <div>
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Workplace Onboarding Document Demands</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Configure checklists required to be provided by candidates during background check portals.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Mandatory Documents Lists */}
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150">
                      <span className="block text-xs font-black font-mono text-slate-450 uppercase">Mandatory PDF Document Upload List</span>
                      
                      {!isReadOnly && (
                        <div className="flex space-x-1">
                          <input 
                            type="text"
                            placeholder="Add doc demand (e.g. Relieving Slip)"
                            value={newDocName}
                            onChange={(e) => setNewDocName(e.target.value)}
                            className="flex-1 text-xs px-3 py-2 border rounded-xl dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={addRequiredDoc}
                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl text-xs font-extrabold"
                          >
                            Add
                          </button>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        {formData.onboarding.requiredDocuments.map((docItem, di) => (
                          <div key={di} className="flex items-center justify-between bg-white dark:bg-slate-900 px-3 py-2 rounded-lg text-xs font-medium border">
                            <span>{docItem}</span>
                            {!isReadOnly && (
                              <button 
                                type="button" 
                                onClick={() => removeRequiredDoc(di)}
                                className="text-slate-400 hover:text-red-500 transition"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* NDA/Policy Acknowledgements */}
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150">
                      <span className="block text-xs font-black font-mono text-slate-450 uppercase">Mandatory NDA & Handbook Agreements</span>
                      
                      {!isReadOnly && (
                        <div className="flex space-x-1">
                          <input 
                            type="text"
                            placeholder="Add policy code (e.g. NDA Accord)"
                            value={newAckName}
                            onChange={(e) => setNewAckName(e.target.value)}
                            className="flex-1 text-xs px-3 py-2 border rounded-xl dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={addRequiredAck}
                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl text-xs font-extrabold"
                          >
                            Add
                          </button>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        {formData.onboarding.mandatoryAcknowledgements.map((ackItem, ai) => (
                          <div key={ai} className="flex items-center justify-between bg-white dark:bg-slate-900 px-3 py-2 rounded-lg text-xs font-medium border">
                            <span>{ackItem}</span>
                            {!isReadOnly && (
                              <button 
                                type="button" 
                                onClick={() => removeRequiredAck(ai)}
                                className="text-slate-400 hover:text-red-500 transition"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Commit Seals & Signatures</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 7: EMAIL SETTINGS ============== */}
            {activeTab === 'email' && !isStaff && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-black tracking-tight flex items-center space-x-2">
                    <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>Communication & SMTP Template Board</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Control the Simple Mail Transfer Protocol configurations and write standard transactional trigger templates.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* SMTP Server setup */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">SMTP Host Port Setup</h3>
                    
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">SMTP Server Host</label>
                        <input 
                          type="text"
                          value={formData.email.smtpSettings.host}
                          disabled={isReadOnly}
                          onChange={(e) => {
                            if (isReadOnly) return;
                            setFormData(prev => ({
                              ...prev,
                              email: {
                                ...prev.email,
                                smtpSettings: {
                                  ...prev.email.smtpSettings,
                                  host: e.target.value
                                }
                              }
                            }));
                          }}
                          className="w-full text-xs font-mono px-3 py-2 border rounded-xl dark:bg-slate-900"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500">SMTP Port</label>
                          <input 
                            type="number"
                            value={formData.email.smtpSettings.port}
                            disabled={isReadOnly}
                            onChange={(e) => {
                              if (isReadOnly) return;
                              setFormData(prev => ({
                                ...prev,
                                email: {
                                  ...prev.email,
                                  smtpSettings: {
                                    ...prev.email.smtpSettings,
                                    port: Number(e.target.value)
                                  }
                                }
                              }));
                            }}
                            className="w-full text-xs font-mono px-3 py-2 border rounded-xl dark:bg-slate-900"
                          />
                        </div>

                        <div className="space-y-1.5 flex flex-col justify-end">
                          <label className="inline-flex items-center space-x-2 text-xs font-bold leading-none py-3 h-10 select-none">
                            <input 
                              type="checkbox"
                              checked={formData.email.smtpSettings.secure}
                              disabled={isReadOnly}
                              onChange={(e) => {
                                if (isReadOnly) return;
                                setFormData(prev => ({
                                  ...prev,
                                  email: {
                                    ...prev.email,
                                    smtpSettings: {
                                      ...prev.email.smtpSettings,
                                      secure: e.target.checked
                                    }
                                  }
                                }));
                              }}
                              className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 border-slate-350"
                            />
                            <span>Use SECURE SSL</span>
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">SMTP Authentican User</label>
                        <input 
                          type="text"
                          value={formData.email.smtpSettings.user}
                          disabled={isReadOnly}
                          onChange={(e) => {
                            if (isReadOnly) return;
                            setFormData(prev => ({
                              ...prev,
                              email: {
                                ...prev.email,
                                smtpSettings: {
                                  ...prev.email.smtpSettings,
                                  user: e.target.value
                                }
                              }
                            }));
                          }}
                          className="w-full text-xs font-mono px-3 py-2 border rounded-xl dark:bg-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">SMTP Server Passphrase</label>
                        <input 
                          type="password"
                          value={formData.email.smtpSettings.pass}
                          disabled={isReadOnly}
                          onChange={(e) => {
                            if (isReadOnly) return;
                            setFormData(prev => ({
                              ...prev,
                              email: {
                                ...prev.email,
                                smtpSettings: {
                                  ...prev.email.smtpSettings,
                                  pass: e.target.value
                                }
                              }
                            }));
                          }}
                          className="w-full text-xs font-mono px-3 py-2 border rounded-xl dark:bg-slate-900"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sender Metadata */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Sender Address Details</h3>
                    
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 h-5/6 flex flex-col justify-around">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Sender Display Name</label>
                        <input 
                          type="text"
                          value={formData.email.senderName}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('email', 'senderName', e.target.value)}
                          className="w-full text-xs px-3 py-2 border rounded-xl dark:bg-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Sender Email Address</label>
                        <input 
                          type="email"
                          value={formData.email.senderEmail}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('email', 'senderEmail', e.target.value)}
                          className="w-full text-xs font-mono px-3 py-2 border rounded-xl dark:bg-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">Reply-To Address</label>
                        <input 
                          type="email"
                          value={formData.email.replyToEmail}
                          disabled={isReadOnly}
                          onChange={(e) => handleTextChange('email', 'replyToEmail', e.target.value)}
                          className="w-full text-xs font-mono px-3 py-2 border rounded-xl dark:bg-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Templates custom strings editing area */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
                  <h3 className="text-xs font-black font-mono text-slate-400 uppercase tracking-widest">Workspace Trigger Email Templates</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Welcome Dispatch Template</span>
                      <textarea 
                        value={formData.email.welcomeTemplate}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('email', 'welcomeTemplate', e.target.value)}
                        className="w-full text-xs font-mono p-3 border rounded-xl h-36 resize-none dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Offer Notification Template</span>
                      <textarea 
                        value={formData.email.offerTemplate}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('email', 'offerTemplate', e.target.value)}
                        className="w-full text-xs font-mono p-3 border rounded-xl h-36 resize-none dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Training Accomplishment Notice</span>
                      <textarea 
                        value={formData.email.trainingTemplate}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('email', 'trainingTemplate', e.target.value)}
                        className="w-full text-xs font-mono p-3 border rounded-xl h-36 resize-none dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Accredited Diploma Release Letter</span>
                      <textarea 
                        value={formData.email.certificateTemplate}
                        disabled={isReadOnly}
                        onChange={(e) => handleTextChange('email', 'certificateTemplate', e.target.value)}
                        className="w-full text-xs font-mono p-3 border rounded-xl h-36 resize-none dark:bg-slate-950 dark:border-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs hover:bg-blue-700 transition shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>Commit Messaging Formats</span>
                    </button>
                  </div>
                )}
              </div>
            )}

          </form>
        </div>

      </div>

    </div>
  );
};
