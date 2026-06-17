"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from './auth-context';
import { OrganizationProfile } from '@/types/organization.types';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';

interface OrganizationContextType {
  orgData: OrganizationProfile;
  loading: boolean;
  saveOrganizationData: (data: OrganizationProfile) => Promise<void>;
  isDefault: boolean;
}

const DEFAULT_ORGANIZATION_PROFILE: OrganizationProfile = {
  companyName: "Cyberbuds Tech Solutions",
  legalName: "Cyberbuds Tech Solutions Private Limited",
  logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=CB&backgroundColor=2563eb",
  bannerUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop",
  tagline: "Pioneering the Next Generation of Autonomous Tech Ecosystems",
  websiteUrl: "https://cyberbuds.in",
  emailAddress: "info@cyberbuds.in",
  contactNumber: "+91 98765 43210",
  alternateContactNumber: "+91 11 4567 8910",
  gstNumber: "09AAACC1234F1Z5",
  panNumber: "AAACC1234F",
  cinNumber: "U72900DL2025PTC123456",
  companyRegistrationNumber: "REG-2025-564732",
  address: {
    addressLine1: "Cyberbuds Innovate Hub, Sector 62",
    addressLine2: "Tower B, Block 4",
    city: "Noida",
    state: "Uttar Pradesh",
    country: "India",
    postalCode: "201301"
  },
  details: {
    industryType: "Information Technology",
    companySize: "101-500 employees",
    foundedYear: "2025",
    timeZone: "Asia/Kolkata (IST)",
    currency: "INR (₹)",
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  },
  socialLinks: {
    linkedin: "https://linkedin.com/company/cyberbuds-tech",
    facebook: "https://facebook.com/cyberbuds.tech",
    instagram: "https://instagram.com/cyberbuds.tech",
    twitterX: "https://x.com/cyberbuds_tech",
    youtube: "https://youtube.com/c/cyberbuds"
  },
  branding: {
    primaryColor: "#2563eb",
    secondaryColor: "#1e293b",
    accentColor: "#3b82f6",
    logoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=CB&backgroundColor=2563eb",
    faviconUrl: "https://api.dicebear.com/7.x/initials/svg?seed=CB",
    loginBannerUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop",
    dashboardBannerUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1200&auto=format&fit=crop",
    emailHeaderLogoUrl: "https://api.dicebear.com/7.x/initials/svg?seed=CB&backgroundColor=2563eb"
  },
  hrConfig: {
    employeeIdFormat: "EMP-{YEAR}-{NUMBER}",
    internIdFormat: "INT-{YEAR}-{NUMBER}",
    certificateFormat: "CERT-{YEAR}-{NUMBER}",
    offerLetterFormat: "OFR-{YEAR}-{NUMBER}",
    experienceLetterFormat: "EXP-{YEAR}-{NUMBER}"
  },
  attendance: {
    officeStartTime: "09:30",
    officeEndTime: "18:30",
    gracePeriod: 15,
    weeklyOffDays: ["Saturday", "Sunday"],
    publicHolidays: [
      { name: "New Year's Day", date: "2026-01-01" },
      { name: "Republic Day", date: "2026-01-26" },
      { name: "Independence Day", date: "2026-08-15" },
      { name: "Gandhi Jayanti", date: "2026-10-02" },
      { name: "Christmas Day", date: "2026-12-25" }
    ],
    halfDayRules: "Working less than 4 hours is logged as a half working day.",
    overtimeRules: "Additional hours logged past 9 hours are subjected to manager/HR audit for overtime multipliers."
  },
  leave: {
    annualLeaveCount: 15,
    sickLeaveCount: 10,
    casualLeaveCount: 8,
    maternityLeaveCount: 84,
    internshipLeaveCount: 5,
    approvalWorkflow: "HR Approval"
  },
  onboarding: {
    defaultEmployeeTrainingPath: "html-basics",
    defaultInternTrainingPath: "html-basics",
    requiredDocuments: ["Aadhaar Card", "PAN Card", "Graduation Certificate", "Design Portfolio"],
    mandatoryAcknowledgements: ["Intellectual Property & Non-Disclosure NDA Accord", "Cyberbuds Dignity & Code of Ethics Policies"],
    welcomeEmailTemplate: "Hi {NAME},\n\nWe are absolutely delighted to welcome you to Cyberbuds Tech Solutions Private Limited!\n\nYour active onboarding path as a {ROLE} in our key {DEPARTMENT} department has been initialised in our developer ecosystem. Tap 'Onboarding' inside the dashboard terminal to verify your document submissions.\n\nBest Regards,\nHR Ops Command Center",
    autoAccountCreation: true
  },
  documents: {
    companySealUrl: "https://api.dicebear.com/7.x/initials/svg?seed=SEAL&backgroundColor=1e293b",
    hrSignatureUrl: "https://api.dicebear.com/7.x/initials/svg?seed=HR&backgroundColor=475569",
    directorSignatureUrl: "https://api.dicebear.com/7.x/initials/svg?seed=DIR&backgroundColor=0f172a"
  },
  email: {
    smtpSettings: {
      host: "smtp.cyberbuds.in",
      port: 587,
      user: "no-reply@cyberbuds.in",
      pass: "••••••••••••••••",
      secure: false
    },
    senderName: "Cyberbuds Human Resources",
    senderEmail: "no-reply@cyberbuds.in",
    replyToEmail: "info@cyberbuds.in",
    welcomeTemplate: "Subject: Welcome to the Cyberbuds Team, {NAME}!\n\nDear {NAME},\n\nWe are thrilled to welcome you to the team. Your login credentials are now active on our dashboard. Seek your department's tech milestones inside your workspace.\n\nWarmest regards,\nHR Administration Team",
    offerTemplate: "Subject: Offer of Internship/Employment - Cyberbuds Tech Solutions\n\nDear {NAME},\n\nCongratulations! We are delighted to extend you an offer for the {POSITION} role at Cyberbuds. We look forward to your brilliant insights and collaborative tech spirit.\n\nSincerely,\nDirector Board",
    trainingTemplate: "Subject: Congratulations! Learning milestone achieved on NextGen Academy\n\nDear {NAME},\n\nYou have successfully completed the path {COURSE_NAME}! Keep up the learning streak.\n\nWarm regards,\nTraining & Academics Board",
    certificateTemplate: "Subject: Accredited Course Certification Release\n\nDear {NAME},\n\nGreat work! Your digital certificate for the successful completion of {COURSE_NAME} has been processed onto your portfolio. Verify the cryptographic hashes in the locker board.\n\nBest operations,\nCyberbuds Academy Command",
    leaveApprovalTemplate: "Subject: Leave Application Update\n\nDear {NAME},\n\nWe would like to inform you that your request for {LEAVE_TYPE} starting {START_DATE} has been APPROVED.\n\nBest regards,\nManaging Supervisor"
  }
};

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export const OrganizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, isDemo } = useAuth();
  const [orgData, setOrgData] = useState<OrganizationProfile>(DEFAULT_ORGANIZATION_PROFILE);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDefault, setIsDefault] = useState<boolean>(true);

  // Subscribe to organization document updates
  useEffect(() => {
    setLoading(true);
    let unsubscribe = () => {};

    if (isDemo) {
      // In Demo Mode, load from localized cache or fall back
      const cached = localStorage.getItem('local_organization_profile');
      if (cached) {
        try {
          setOrgData(JSON.parse(cached));
          setIsDefault(false);
        } catch (e) {
          setOrgData(DEFAULT_ORGANIZATION_PROFILE);
          setIsDefault(true);
        }
      } else {
        setOrgData(DEFAULT_ORGANIZATION_PROFILE);
        setIsDefault(true);
      }
      setLoading(false);
    } else {
      // Real database fetch
      const docRef = doc(db, 'organization', 'company_profile');
      
      unsubscribe = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          setOrgData(snap.data() as OrganizationProfile);
          setIsDefault(false);
        } else {
          setOrgData(DEFAULT_ORGANIZATION_PROFILE);
          setIsDefault(true);
        }
        setLoading(false);
      }, (error) => {
        console.warn("Could not load organization collection. Fallback to default configurations.");
        setOrgData(DEFAULT_ORGANIZATION_PROFILE);
        setIsDefault(true);
        setLoading(false);
      });
    }

    return () => unsubscribe();
  }, [isDemo]);

  // Save changes
  const saveOrganizationData = async (updatedData: OrganizationProfile) => {
    if (isDemo) {
      localStorage.setItem('local_organization_profile', JSON.stringify(updatedData));
      setOrgData(updatedData);
      setIsDefault(false);
    } else {
      const path = 'organization/company_profile';
      try {
        const docRef = doc(db, 'organization', 'company_profile');
        await setDoc(docRef, {
          ...updatedData,
          updatedAt: new Date().toISOString(),
          updatedBy: profile?.displayName || profile?.email || 'admin'
        }, { merge: true });
        setOrgData(updatedData);
        setIsDefault(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  // Inject CSS Variables dynamically into body to apply custom colors across UI
  useEffect(() => {
    if (orgData && orgData.branding) {
      const primary = orgData.branding.primaryColor || '#2563eb';
      const secondary = orgData.branding.secondaryColor || '#1e293b';
      const accent = orgData.branding.accentColor || '#3b82f6';

      try {
        const root = document.documentElement;
        root.style.setProperty('--primary-brand-color', primary);
        root.style.setProperty('--secondary-brand-color', secondary);
        root.style.setProperty('--accent-brand-color', accent);
      } catch (e) {
        console.warn("Can't update styling outside browser iframe", e);
      }
    }
  }, [orgData]);

  return (
    <OrganizationContext.Provider value={{ orgData, loading, saveOrganizationData, isDefault }}>
      {children}
    </OrganizationContext.Provider>
  );
};

export const useOrganization = () => {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
};
