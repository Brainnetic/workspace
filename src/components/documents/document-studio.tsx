"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/auth-context';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrganization } from '@/context/organization-context';
import { 
  FileText, 
  Award, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  Download, 
  Copy, 
  User, 
  Calendar, 
  Briefcase, 
  DollarSign, 
  Stamp, 
  QrCode, 
  Sparkles, 
  Plus, 
  History, 
  ShieldCheck, 
  Settings, 
  Check, 
  Laptop, 
  BookOpen, 
  Workflow,
  ExternalLink,
  Lock,
  RefreshCw,
  Maximize2,
  Trash2
} from 'lucide-react';
import { db } from '@/config/firebase';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';

// Document schemas & interfaces
export type DocType = 'EXPERIENCE_LETTER' | 'INTERNSHIP_LETTER' | 'OFFER_LETTER' | 'RELIEVING_LETTER' | 'COMPLETION_CERTIFICATE' | 'TRAINING_CERTIFICATE';

interface DocumentTemplate {
  id: DocType;
  name: string;
  shortName: string;
  themeColor: string;
  accentBg: string;
  primaryRole: string;
  prefix: string;
  description: string;
}

const TEMPLATES: DocumentTemplate[] = [
  { id: 'OFFER_LETTER', name: 'Corporate Offer Letter', shortName: 'Offer Letter', themeColor: 'indigo', accentBg: 'from-indigo-600 to-blue-600', primaryRole: 'Candidate Selection', prefix: 'OFR-CB', description: 'Formal employment & internship contract guidelines with compensation terms.' },
  { id: 'INTERNSHIP_LETTER', name: 'Internship Completion Letter', shortName: 'Completion Letter', themeColor: 'teal', accentBg: 'from-teal-600 to-cyan-600', primaryRole: 'Feedback & Learning', prefix: 'INT-CB', description: 'Chronology of internship assignments, team feedback, and milestone acknowledgements.' },
  { id: 'EXPERIENCE_LETTER', name: 'Work Experience Letter', shortName: 'Experience Letter', themeColor: 'sky', accentBg: 'from-sky-600 to-emerald-600', primaryRole: 'Employment History', prefix: 'EXP-CB', description: 'Certified corporate credential stating permanent role tenure and professional conduct.' },
  { id: 'RELIEVING_LETTER', name: 'Service Relieving Letter', shortName: 'Relieving Letter', themeColor: 'rose', accentBg: 'from-rose-600 to-orange-500', primaryRole: 'Exit Handover', prefix: 'RLV-CB', description: 'De-provisioning checklist and service liability clearance certification.' },
  { id: 'COMPLETION_CERTIFICATE', name: 'Internship Completion Certificate', shortName: 'Intern Certificate', themeColor: 'amber', accentBg: 'from-amber-500 via-orange-500 to-amber-600', primaryRole: 'Official Credentials', prefix: 'CRT-CB', description: 'Premium credential badge decorated in high-contrast gold accents for official portfolios.' },
  { id: 'TRAINING_CERTIFICATE', name: 'Training Achievement Certificate', shortName: 'Training Certificate', themeColor: 'violet', accentBg: 'from-violet-600 to-fuchsia-600', primaryRole: 'Skills Excellence', prefix: 'TRN-CB', description: 'Rigorous capability compliance badge certifying full stack or systems training.' }
];

interface EmployeeProfile {
  fullName: string;
  role: string;
  department: string;
  stipend: string;
  startDate: string;
  endDate: string;
  mentorName: string;
  skillsAcquired: string[];
  performanceScore: string;
  assignedEmail: string;
  docId: string;
  verificationHash: string;
  conduct: string;
  projectName: string;
}

const INITIAL_MOCK_PROFILES: Record<DocType, EmployeeProfile> = {
  OFFER_LETTER: {
    fullName: 'Kabir Malhotra',
    role: 'Associate DevOps Engineer Intern',
    department: 'Cloud Infrastructure & SRE',
    stipend: '₹45,000 / Month',
    startDate: '2026-06-15',
    endDate: '2026-12-15',
    mentorName: 'Arjun Mehta (DevOps Manager)',
    skillsAcquired: ['Infrastructure as Code', 'Docker', 'Kubernetes Architecture', 'AWS Security', 'Terraform CI/CD'],
    performanceScore: 'N/A',
    assignedEmail: 'kabir.malhotra@cyberbuds.in',
    docId: 'OFR-CB-2026-00451',
    verificationHash: 'cb_hash_9f4e2c9a1da88b2c5d',
    conduct: 'Excellent',
    projectName: 'Kubernetes Multi-Region Auto-Cluster Integration'
  },
  INTERNSHIP_LETTER: {
    fullName: 'Ananya Roy',
    role: 'Full-Stack Developer Intern',
    department: 'Software Engineering',
    stipend: '₹35,000 / Month',
    startDate: '2026-02-10',
    endDate: '2026-05-10',
    mentorName: 'Siddharth Mehta (Engineering Director)',
    skillsAcquired: ['Next.js App Router', 'Tailwind CSS', 'TypeScript', 'Secure API Integration', 'Firestore Systems'],
    performanceScore: '9.6 / 10',
    assignedEmail: 'ananya.roy@cyberbuds.in',
    docId: 'INT-CB-2026-00321',
    verificationHash: 'cb_hash_3a4c5b6ff8d7e90c2a',
    conduct: 'Outstanding',
    projectName: 'Internal HRMS Employee Portal Design & Architecture'
  },
  EXPERIENCE_LETTER: {
    fullName: 'Rohan Deshmukh',
    role: 'Senior Software Engineer Intern',
    department: 'Product Development',
    stipend: '₹40,000 / Month',
    startDate: '2025-12-01',
    endDate: '2026-05-25',
    mentorName: 'Rajdeep Sen (Chief Technology Officer)',
    skillsAcquired: ['React micro-frontend architecture', 'Postgres Optimization', 'State Sync', 'GraphQL Federated APIs'],
    performanceScore: '9.8 / 10',
    assignedEmail: 'rohan.deshmukh@cyberbuds.in',
    docId: 'EXP-CB-2026-00124',
    verificationHash: 'cb_hash_9a87d6f51cb329fd4e',
    conduct: 'Exemplary',
    projectName: 'Micro-Frontend Core State Controller Integration'
  },
  RELIEVING_LETTER: {
    fullName: 'Pooja Hegde',
    role: 'UI/UX Visual Designer',
    department: 'Creative & User Experience',
    stipend: '₹55,000 / Month',
    startDate: '2025-02-15',
    endDate: '2026-05-25',
    mentorName: 'Meera Johar (Lead Product Designer)',
    skillsAcquired: ['Interactive prototyping', 'Bento-grid layouts', 'SVG Design systems', 'Design Token Automation'],
    performanceScore: '9.4 / 10',
    assignedEmail: 'pooja.hegde@cyberbuds.in',
    docId: 'RLV-CB-2026-00219',
    verificationHash: 'cb_hash_ef440c94da83c675fb',
    conduct: 'Highly Professional',
    projectName: 'CyberBuds Corporate Digital Brand Identity 2.0'
  },
  COMPLETION_CERTIFICATE: {
    fullName: 'Arjun Banerjee',
    role: 'Frontend Engineering Intern',
    department: 'Web Interfaces Group',
    stipend: '₹30,000 / Month',
    startDate: '2025-11-10',
    endDate: '2026-04-10',
    mentorName: 'Vikram Joshi (Frontend Lead)',
    skillsAcquired: ['Modern CSS Grid', 'Custom Layout Engine', 'Animation Choreography', 'Component Library design'],
    performanceScore: '9.5 / 10',
    assignedEmail: 'arjun.banerjee@cyberbuds.in',
    docId: 'CRT-CB-2026-00987',
    verificationHash: 'cb_hash_12ec3d45ef67ab89cd',
    conduct: 'Excellent',
    projectName: 'Visual Credentials Verified Badge Engine'
  },
  TRAINING_CERTIFICATE: {
    fullName: 'Neha Sharma',
    role: 'Security Analyst Trainee',
    department: 'Digital Security Office',
    stipend: 'N/A (Trainee)',
    startDate: '2026-04-01',
    endDate: '2026-04-29',
    mentorName: 'Sarah Sengupta (Lead CyberSec Architect)',
    skillsAcquired: ['AWS Security Compliance', 'Docker Sandbox Isolation', 'OAuth Security Best Practices', 'Penetration Testing'],
    performanceScore: '100% Audit Pass',
    assignedEmail: 'neha.sharma@cyberbuds.in',
    docId: 'TRN-CB-2026-00567',
    verificationHash: 'cb_hash_e5d6c7b8a9012345ef',
    conduct: 'Disciplined',
    projectName: 'Container Sandbox Security Auditing and Harden Script'
  }
};

interface EnrollableCandidate {
  id: string;
  fullName: string;
  email: string;
  role: string;
  department: string;
  stipend: string;
  startDate: string;
  endDate: string;
  mentorName: string;
  skills: string;
  projectName: string;
}

const ENROLLABLE_CANDIDATES: EnrollableCandidate[] = [
  {
    id: "CB-EMP-101",
    fullName: "Kabir Malhotra",
    email: "kabir.malhotra@cyberbuds.in",
    role: "Associate DevOps Engineer Intern",
    department: "Cloud Infrastructure & SRE",
    stipend: "₹45,000 / Month",
    startDate: "2026-06-15",
    endDate: "2026-12-15",
    mentorName: "Arjun Mehta (DevOps Manager)",
    skills: "Infrastructure as Code, Docker, Kubernetes Architecture, AWS Security, Terraform CI/CD",
    projectName: "Kubernetes Multi-Region Auto-Cluster Integration"
  },
  {
    id: "CB-EMP-102",
    fullName: "Ananya Roy",
    email: "ananya.roy@cyberbuds.in",
    role: "Full-Stack Developer Intern",
    department: "Software Engineering",
    stipend: "₹35,000 / Month",
    startDate: "2026-02-10",
    endDate: "2026-05-10",
    mentorName: "Siddharth Mehta (Engineering Director)",
    skills: "Next.js App Router, Tailwind CSS, TypeScript, Secure API Integration, Firestore Systems",
    projectName: "Internal HRMS Employee Portal Design & Architecture"
  },
  {
    id: "CB-EMP-103",
    fullName: "Rohan Deshmukh",
    email: "rohan.deshmukh@cyberbuds.in",
    role: "Senior Software Engineer Intern",
    department: "Product Development",
    stipend: "₹40,000 / Month",
    startDate: "2025-12-01",
    endDate: "2026-05-25",
    mentorName: "Rajdeep Sen (Chief Technology Officer)",
    skills: "React micro-frontend architecture, Postgres Optimization, State Sync, GraphQL Federated APIs",
    projectName: "Micro-Frontend Core State Controller Integration"
  },
  {
    id: "CB-EMP-104",
    fullName: "Pooja Hegde",
    email: "pooja.hegde@cyberbuds.in",
    role: "UI/UX Visual Designer",
    department: "Creative & User Experience",
    stipend: "₹55,000 / Month",
    startDate: "2025-02-15",
    endDate: "2026-05-25",
    mentorName: "Meera Johar (Lead Product Designer)",
    skills: "Interactive prototyping, Bento-grid layouts, SVG Design systems, Design Token Automation",
    projectName: "CyberBuds Corporate Digital Brand Identity 2.0"
  },
  {
    id: "CB-EMP-105",
    fullName: "Arjun Banerjee",
    email: "arjun.banerjee@cyberbuds.in",
    role: "Frontend Engineering Intern",
    department: "Web Interfaces Group",
    stipend: "₹30,000 / Month",
    startDate: "2025-11-10",
    endDate: "2026-04-10",
    mentorName: "Vikram Joshi (Frontend Lead)",
    skills: "Modern CSS Grid, Custom Layout Engine, Animation Choreography, Component Library design",
    projectName: "Visual Credentials Verified Badge Engine"
  },
  {
    id: "CB-EMP-106",
    fullName: "Neha Sharma",
    email: "neha.sharma@cyberbuds.in",
    role: "Security Analyst Trainee",
    department: "Digital Security Office",
    stipend: "N/A (Trainee)",
    startDate: "2026-04-01",
    endDate: "2026-04-29",
    mentorName: "Sarah Sengupta (Lead CyberSec Architect)",
    skills: "AWS Security Compliance, Docker Sandbox Isolation, OAuth Security Best Practices, Penetration Testing",
    projectName: "Container Sandbox Security Auditing and Harden Script"
  },
  {
    id: "CB-EMP-107",
    fullName: "Arjun Mehta",
    email: "arjun.mehta@cyberbuds.in",
    role: "DevOps Engineer Associate",
    department: "Cloud Infrastructure",
    stipend: "₹45,000 / Month",
    startDate: "2026-06-01",
    endDate: "2026-12-31",
    mentorName: "Rajdeep Sen (CTO)",
    skills: "Terraform, Kubernetes, Vault, Github Actions",
    projectName: "Corporate Vault Secrets & Policy Migration"
  },
  {
    id: "CB-EMP-108",
    fullName: "Priya Sharma",
    email: "priya.sharma@cyberbuds.in",
    role: "Frontend Developer",
    department: "Product UX Engineering",
    stipend: "₹38,000 / Month",
    startDate: "2026-05-01",
    endDate: "2026-11-01",
    mentorName: "Vikram Joshi (Frontend Lead)",
    skills: "Tailwind, Framer Motion, TypeScript, Playwright",
    projectName: "Micro-Interaction Design System Tokens"
  }
];

interface IssuedLog {
  docId: string;
  docType: DocType;
  fullName: string;
  role: string;
  issuedDate: string;
  verificationHash: string;
}

const TEMPLATE_PRESETS = [
  { id: 'cyberbuds', name: 'CyberBuds Royal Blue', primary: 'text-blue-600', bg: 'bg-blue-600', border: 'border-blue-600', textAccent: 'text-blue-750' },
  { id: 'linear', name: 'Linear Dark Indigo', primary: 'text-indigo-600', bg: 'bg-indigo-600', border: 'border-indigo-600', textAccent: 'text-indigo-750' },
  { id: 'credly', name: 'Gold Medal Accent', primary: 'text-amber-500', bg: 'bg-amber-500', border: 'border-amber-500', textAccent: 'text-amber-600' },
  { id: 'zoho', name: 'Zoho Emerald Tech', primary: 'text-teal-600', bg: 'bg-teal-600', border: 'border-teal-600', textAccent: 'text-teal-750' }
];

export const DocumentStudio: React.FC = () => {
  const { profile } = useAuth();
  const { orgData } = useOrganization();
  const isReadOnly = profile?.role === 'EMPLOYEE' || profile?.role === 'INTERN';

  const [selectedDocType, setSelectedDocType] = useState<DocType>('OFFER_LETTER');
  
  // Real-time editable state synchronized with selectedDocType
  const [profiles, setProfiles] = useState<Record<DocType, EmployeeProfile>>(INITIAL_MOCK_PROFILES);
  const currentProfile = profiles[selectedDocType];

  useEffect(() => {
    if (profile && (profile.role === 'EMPLOYEE' || profile.role === 'INTERN')) {
      const userProfiles: Record<DocType, EmployeeProfile> = {} as Record<DocType, EmployeeProfile>;
      (Object.keys(INITIAL_MOCK_PROFILES) as DocType[]).forEach(tmplId => {
        const defPrf = INITIAL_MOCK_PROFILES[tmplId];
        userProfiles[tmplId] = {
          ...defPrf,
          fullName: profile.displayName || defPrf.fullName,
          role: profile.role === 'INTERN'
            ? 'Associate Full-Stack Developer Intern'
            : 'Software Security Analyst',
          department: profile.department || defPrf.department,
          assignedEmail: profile.email || defPrf.assignedEmail,
          startDate: profile.joinDate || defPrf.startDate,
        };
      });
      setProfiles(userProfiles);
    } else {
      setProfiles(INITIAL_MOCK_PROFILES);
    }
  }, [profile]);

  const [activePreset, setActivePreset] = useState('cyberbuds');
  const [showQRModal, setShowQRModal] = useState<string | null>(null);
  
  // Dynamic signature inputs
  const [signatoryName, setSignatoryName] = useState('Sarah Sengupta');
  const [signatoryTitle, setSignatoryTitle] = useState('Head of HR Operations');
  const [issueDate, setIssueDate] = useState('May 29, 2026');

  // Issued list logs state
  const [issuedLogs, setIssuedLogs] = useState<IssuedLog[]>([
    { docId: 'OFR-CB-2026-00451', docType: 'OFFER_LETTER', fullName: 'Kabir Malhotra', role: 'Associate DevOps Engineer Intern', issuedDate: '2026-05-29', verificationHash: 'cb_hash_9f4e2c9a1da88b2c5d' },
    { docId: 'INT-CB-2026-00321', docType: 'INTERNSHIP_LETTER', fullName: 'Ananya Roy', role: 'Full-Stack Developer Intern', issuedDate: '2026-05-28', verificationHash: 'cb_hash_3a4c5b6ff8d7e90c2a' },
    { docId: 'EXP-CB-2026-00124', docType: 'EXPERIENCE_LETTER', fullName: 'Rohan Deshmukh', role: 'Senior Software Engineer Intern', issuedDate: '2026-05-25', verificationHash: 'cb_hash_9a87d6f51cb329fd4e' },
    { docId: 'RLV-CB-2026-00219', docType: 'RELIEVING_LETTER', fullName: 'Pooja Hegde', role: 'UI/UX Visual Designer', issuedDate: '2026-05-20', verificationHash: 'cb_hash_ef440c94da83c675fb' },
    { docId: 'CRT-CB-2026-00987', docType: 'COMPLETION_CERTIFICATE', fullName: 'Arjun Banerjee', role: 'Frontend Engineering Intern', issuedDate: '2026-05-18', verificationHash: 'cb_hash_12ec3d45ef67ab89cd' },
    { docId: 'TRN-CB-2026-00567', docType: 'TRAINING_CERTIFICATE', fullName: 'Neha Sharma', role: 'Security Analyst Trainee', issuedDate: '2026-04-29', verificationHash: 'cb_hash_e5d6c7b8a9012345ef' }
  ]);

  // Blockchain Ledger Verification Sandbox States
  const [verificationInput, setVerificationInput] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'scanning' | 'found' | 'error'>('idle');
  const [verifiedRecord, setVerifiedRecord] = useState<IssuedLog | null>(null);
  const [hashTrace, setHashTrace] = useState<string[]>([]);
  const [showToast, setShowToast] = useState<string | null>(null);

  // New candidate creation inline builder inputs
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newFormType, setNewFormType] = useState<DocType>('OFFER_LETTER');
  const [newFormValues, setNewFormValues] = useState({
    fullName: '',
    role: '',
    department: '',
    stipend: '₹35,000 / Month',
    startDate: '2026-06-01',
    endDate: '2026-09-01',
    mentorName: 'Sarah Sengupta',
    skills: 'React, Node.js, Next.js',
    projectName: 'CyberBuds Internal Optimization'
  });

  const [candidateSearchQuery, setCandidateSearchQuery] = useState('');
  const [showCandidateDropdown, setShowCandidateDropdown] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const candidateSearchRef = useRef<HTMLDivElement>(null);

  const [dbCandidates, setDbCandidates] = useState<EnrollableCandidate[]>([]);

  // 1. Listen to 'onboardings' collection
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'onboardings'), (snapshot) => {
      const candidates: EnrollableCandidate[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        candidates.push({
          id: data.id || docSnap.id,
          fullName: data.fullName || '',
          email: data.email || '',
          role: data.offer?.offeredRole || data.forms?.previousDesignation || 'Intern / Associate',
          department: data.forms?.department || 'Operations Office',
          stipend: data.offer?.compensation || '₹35,000 / Month',
          startDate: data.offer?.joiningDate || new Date().toISOString().split('T')[0],
          endDate: data.forms?.endDate || new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0],
          mentorName: data.forms?.mentorName || 'Sarah Sengupta',
          skills: data.forms?.skills || '',
          projectName: data.forms?.projectName || 'CyberBuds Internal Optimization'
        });
      });
      setDbCandidates(candidates);
    }, (error) => {
      console.error("Error reading onboardings collection: ", error);
    });
    return () => unsub();
  }, []);

  // 2. Listen to 'documentProfiles' collection
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'documentProfiles'), (snapshot) => {
      const dbProfiles: Partial<Record<DocType, EmployeeProfile>> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const type = data.docType as DocType;
        if (type) {
          dbProfiles[type] = data as EmployeeProfile;
        }
      });
      setProfiles(prev => ({
        ...prev,
        ...dbProfiles
      }));
    }, (error) => {
      console.error("Error reading documentProfiles collection: ", error);
    });
    return () => unsub();
  }, []);

  // 3. Listen to 'issuedDocuments' collection
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'issuedDocuments'), (snapshot) => {
      const logs: IssuedLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push(docSnap.data() as IssuedLog);
      });
      setIssuedLogs(prev => {
        const combined = [...logs, ...prev];
        const unique = combined.filter((v, i, a) => a.findIndex(t => t.docId === v.docId) === i);
        return unique;
      });
    }, (error) => {
      console.error("Error reading issuedDocuments collection: ", error);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (candidateSearchRef.current && !candidateSearchRef.current.contains(event.target as Node)) {
        setShowCandidateDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Action feedback timeout triggers
  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleProfileFieldChange = async (key: keyof EmployeeProfile, value: any) => {
    const updatedProfile = {
      ...profiles[selectedDocType],
      [key]: value
    };

    setProfiles(prev => ({
      ...prev,
      [selectedDocType]: updatedProfile
    }));

    try {
      await setDoc(doc(db, 'documentProfiles', selectedDocType), {
        ...updatedProfile,
        docType: selectedDocType
      });
    } catch (err) {
      console.error("Failed to save customizable document profile to firestore: ", err);
    }
  };

  const runVerificationScan = (docIdToScan: string) => {
    setVerificationInput(docIdToScan);
    setVerificationStatus('scanning');
    setHashTrace([]);
    
    // Animate trace decryption sequence lines
    const traces = [
      `Initializing TLS handshake to CyberBuds private certification node... SUCCESS`,
      `Pulling hash matrix for identifier ${docIdToScan}...`,
      `Comparing CRC-32 and SHA-256 digital seals against company root ledger...`,
      `Matching block timestamp signature... SUCCESS`
    ];

    traces.forEach((t, i) => {
      setTimeout(() => {
        setHashTrace(prev => [...prev, t]);
      }, (i + 1) * 450);
    });

    setTimeout(() => {
      const match = issuedLogs.find(l => l.docId.toLowerCase().trim() === docIdToScan.toLowerCase().trim() || l.verificationHash.toLowerCase().trim() === docIdToScan.toLowerCase().trim());
      if (match) {
        setVerifiedRecord(match);
        setVerificationStatus('found');
        triggerToast('Credential verified with secure blockchain proof!');
      } else {
        setVerificationStatus('error');
        triggerToast('Reference code incorrect or unverified.');
      }
    }, 2000);
  };

  const handleIssueCredential = async () => {
    if (isReadOnly) {
      triggerToast('Permission Denied: Issuing credentials is reserved for Admins/Managers.');
      return;
    }
    const prof = profiles[selectedDocType];
    
    let targetDocId = prof.docId;
    let targetHash = prof.verificationHash;

    // Check if copy already exists in log
    if (issuedLogs.some(l => l.docId === prof.docId)) {
      // Regenerate unique doc ID and hash to simulate real issuing of secondary duplicate
      const randId = Math.floor(100 + Math.random() * 900);
      targetDocId = `${prof.docId.slice(0, 12)}-${randId}`;
      targetHash = `cb_hash_${Math.random().toString(16).substr(2, 16)}`;
      
      setProfiles(prev => ({
        ...prev,
        [selectedDocType]: {
          ...prev[selectedDocType],
          docId: targetDocId,
          verificationHash: targetHash
        }
      }));
    }

    const newLog: IssuedLog = {
      docId: targetDocId,
      docType: selectedDocType,
      fullName: prof.fullName,
      role: prof.role,
      issuedDate: new Date().toISOString().split('T')[0],
      verificationHash: targetHash
    };

    try {
      await setDoc(doc(db, 'issuedDocuments', targetDocId), newLog);
      triggerToast(`Successfully issued new '${TEMPLATES.find(t => t.id === selectedDocType)?.shortName}' credential!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `issuedDocuments/${targetDocId}`);
    }
  };

  const handleCreateNewProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      triggerToast('Permission Denied: Enrolling new candidates is reserved for Admins/Managers.');
      return;
    }
    if (!newFormValues.fullName || !newFormValues.role) {
      triggerToast('Full Name and Role are required.');
      return;
    }

    const templateMeta = TEMPLATES.find(t => t.id === newFormType);
    const uniqueIdNum = Math.floor(10000 + Math.random() * 90000);
    const newDocId = `${templateMeta?.prefix || 'CB-DOC'}-2026-0${uniqueIdNum}`;
    const newHash = `cb_hash_${Math.random().toString(16).substr(2, 18)}`;

    const freshProfile: EmployeeProfile = {
      fullName: newFormValues.fullName,
      role: newFormValues.role,
      department: newFormValues.department || 'Operations Office',
      stipend: newFormValues.stipend,
      startDate: newFormValues.startDate,
      endDate: newFormValues.endDate,
      mentorName: newFormValues.mentorName || signatoryName,
      skillsAcquired: newFormValues.skills.split(',').map(s => s.trim()).filter(Boolean),
      performanceScore: '9.5 / 10',
      assignedEmail: `${newFormValues.fullName.toLowerCase().replace(/\s+/g, '.')}@cyberbuds.in`,
      docId: newDocId,
      verificationHash: newHash,
      conduct: 'Exemplary',
      projectName: newFormValues.projectName || 'Internal System Migration'
    };

    const onboardingId = selectedCandidateId || `cand-${Date.now()}`;
    const newCand = {
      id: onboardingId,
      fullName: newFormValues.fullName,
      email: `${newFormValues.fullName.toLowerCase().replace(/\s+/g, '.')}@cyberbuds.in`,
      stage: 'ONBOARDING_COMPLETED',
      employmentType: newFormType.includes('INTERN') || newFormType.includes('TRAINING') ? 'INTERN' : 'FULL_TIME',
      appliedDate: newFormValues.startDate,
      forms: {
        fullName: newFormValues.fullName,
        email: `${newFormValues.fullName.toLowerCase().replace(/\s+/g, '.')}@cyberbuds.in`,
        phone: '', dob: '', gender: 'Male',
        emergencyName: '', emergencyRelation: '', emergencyPhone: '', currentAddress: '', permanentAddress: '',
        degree: '', collegeName: '', gradYear: '', cgpaPercentage: '', skills: newFormValues.skills,
        previousCompany: '', previousDuration: '', previousDesignation: '',
        bankName: '', accountNumber: '', ifscCode: '', holderName: '',
        aadhaarNumber: '', panNumber: '', idProofName: '', resumeName: '', educationCertificateName: ''
      },
      verification: {
        aadhaarStatus: 'VERIFIED', panStatus: 'VERIFIED', resumeStatus: 'VERIFIED', educationStatus: 'VERIFIED', overallStatus: 'VERIFIED'
      },
      offer: {
        offeredRole: newFormValues.role,
        compensation: newFormValues.stipend,
        joiningDate: newFormValues.startDate,
        employmentType: newFormType.includes('INTERN') || newFormType.includes('TRAINING') ? 'INTERN' : 'FULL_TIME',
        offerStatus: 'ACCEPTED',
        templateType: newFormType.includes('INTERN') ? 'INTERN_STIPEND' : 'STANDARD_OFFER'
      },
      checklist: {
        accountCreated: true,
        assignedEmail: `${newFormValues.fullName.toLowerCase().replace(/\s+/g, '.')}@cyberbuds.in`,
        welcomeKitSent: true,
        deviceAllocated: 'Completed',
        policyAcknowledged: true,
        assignedTrainingId: 'course-1'
      },
      timeline: [
        { id: `t-${Date.now()}`, stage: 'JOINED', timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '), message: 'Validated & enrolled via Document Studio.', updatedBy: 'Admin' }
      ]
    };

    try {
      // 1. Save onboarding record to reflect globally across dashboards
      await setDoc(doc(db, 'onboardings', onboardingId), newCand);

      // 2. Save customization profile to documentProfiles index
      await setDoc(doc(db, 'documentProfiles', newFormType), {
        ...freshProfile,
        docType: newFormType
      });

      // 3. Log issued instance to public secure blockchain ledger
      const initialLog: IssuedLog = {
        docId: freshProfile.docId,
        docType: newFormType,
        fullName: freshProfile.fullName,
        role: freshProfile.role,
        issuedDate: new Date().toISOString().split('T')[0],
        verificationHash: freshProfile.verificationHash
      };
      await setDoc(doc(db, 'issuedDocuments', freshProfile.docId), initialLog);

      // 4. Update preview state locally
      setProfiles(prev => ({
        ...prev,
        [newFormType]: freshProfile
      }));

      setSelectedDocType(newFormType);
      setIsCreatingNew(false);
      triggerToast(`Validated & enrolled ${freshProfile.fullName} successfully!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `onboardings/${onboardingId}`);
    }
  };

  const handleTriggerPrint = () => {
    triggerToast('Preparing high fidelity print layer... Printing requested.');
    window.print();
  };

  const handleCopyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerToast('Copied secure verification hash token to clipboard!');
  };

  const allCandidates: EnrollableCandidate[] = [
    ...dbCandidates,
    ...ENROLLABLE_CANDIDATES.filter(staticCand => !dbCandidates.some(dbCand => dbCand.fullName.toLowerCase() === staticCand.fullName.toLowerCase()))
  ];

  const activeTemplate = TEMPLATES.find(t => t.id === selectedDocType)!;

  // Color mappings for modern startups accent lines and details
  const getAccentColorStyle = (type: DocType) => {
    switch (type) {
      case 'OFFER_LETTER': return { primary: 'text-indigo-600', fill: 'fill-indigo-600', border: 'border-indigo-150', accent: 'bg-indigo-600', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'INTERNSHIP_LETTER': return { primary: 'text-teal-600', fill: 'fill-teal-600', border: 'border-teal-150', accent: 'bg-teal-600', badge: 'bg-teal-50 text-teal-700 border-teal-200' };
      case 'EXPERIENCE_LETTER': return { primary: 'text-sky-600', fill: 'fill-sky-600', border: 'border-sky-150', accent: 'bg-sky-650', badge: 'bg-sky-50 text-sky-700 border-sky-200' };
      case 'RELIEVING_LETTER': return { primary: 'text-rose-600', fill: 'fill-rose-600', border: 'border-rose-150', accent: 'bg-rose-600', badge: 'bg-rose-50 text-rose-700 border-rose-200' };
      case 'COMPLETION_CERTIFICATE': return { primary: 'text-amber-500', fill: 'fill-amber-500', border: 'border-amber-200', accent: 'bg-amber-500', badge: 'bg-amber-50 text-amber-850 border-amber-200' };
      case 'TRAINING_CERTIFICATE': return { primary: 'text-violet-600', fill: 'fill-violet-600', border: 'border-violet-150', accent: 'bg-violet-600', badge: 'bg-violet-50 text-violet-750 border-violet-200' };
    }
  };

  const activeColor = getAccentColorStyle(selectedDocType);

  return (
    <div className="space-y-8" id="document-studio-container">
      {/* Toast Feedback */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 right-8 z-[100] flex items-center space-x-2.5 bg-slate-900 text-slate-100 px-4 py-3 rounded-xl shadow-2xl border border-slate-800 text-xs font-semibold"
          >
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
            <span>{showToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Overview Card */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="bg-blue-150 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded">
              A4 Enterprise Templates
            </span>
            <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded flex items-center space-x-1">
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              <span>Ledger Verified</span>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            CyberBuds Document Studio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Generate, customize, and audit blockchain-hash secured credentials for employees and interns. Ready for digital ledger verification and print-to-PDF dispatch.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          {isReadOnly ? (
            <span className="inline-flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 px-3.5 py-2.5 rounded-xl text-xs font-bold shadow-sm">
              <Lock className="h-4 w-4 text-amber-500" />
              <span>Read-Only Portal (Locked)</span>
            </span>
          ) : (
            <>
              <button
                onClick={() => setIsCreatingNew(true)}
                className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs tracking-tight shadow-md transition-all active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                <span>Enroll New Candidate</span>
              </button>
              
              <button
                onClick={handleIssueCredential}
                className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-850 text-slate-100 px-4 py-2.5 rounded-lg text-xs font-bold tracking-tight shadow dark:bg-slate-800 dark:hover:bg-slate-750 transition-all active:scale-[0.98]"
              >
                <Stamp className="h-4 w-4 text-emerald-400" />
                <span>Generate & Issue Seal</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Controls & Edit Workspace (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* 1. Template Selector Rail */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-205 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase flex items-center justify-between">
              <span>Select Active Document</span>
              <span className="text-[10px] font-bold text-blue-500 lowercase">6 loaded</span>
            </h3>
            
            <div className="space-y-1">
              {TEMPLATES.map((tmpl) => {
                const isSelected = selectedDocType === tmpl.id;
                const tmplColor = getAccentColorStyle(tmpl.id);
                return (
                  <button
                    key={tmpl.id}
                    onClick={() => setSelectedDocType(tmpl.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border text-left ${
                      isSelected 
                        ? 'bg-slate-50 border-slate-350 dark:bg-slate-800/60 dark:border-slate-700' 
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-850/40'
                    }`}
                  >
                    <div className="flex items-center space-x-3 max-w-[85%]">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? tmplColor.accent + ' text-white' : 'bg-slate-105 dark:bg-slate-800 text-slate-500'
                      }`}>
                        {tmpl.id.includes('CERTIFICATE') ? <Award className="h-4.5 w-4.5" /> : <FileText className="h-4.5 w-4.5" />}
                      </div>
                      <div className="truncate">
                        <p className={`text-xs font-bold leading-tight ${isSelected ? 'text-slate-805 dark:text-slate-105' : 'text-slate-600 dark:text-slate-400'}`}>
                          {tmpl.shortName}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{tmpl.primaryRole}</p>
                      </div>
                    </div>
                    {isSelected && (
                      <div className={`h-2 w-2 rounded-full ${tmplColor.accent} animate-pulse`}></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Interactive Document Sandbox Customizer */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-205 dark:border-slate-800 p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Settings className="h-4 w-4 text-slate-500" />
                <h2 className="text-xs font-black tracking-widest uppercase text-slate-700 dark:text-slate-300">
                  Live Customizer
                </h2>
              </div>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase border ${activeColor.badge}`}>
                {activeTemplate.shortName} Mode
              </span>
            </div>

            {/* Editing attributes inputs */}
            {isReadOnly && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 space-y-2">
                <div className="flex items-start space-x-2.5 text-amber-800 dark:text-amber-400">
                  <Lock className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-500" />
                  <div>
                    <h4 className="font-bold text-xs">Read-Only Employee View</h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5">
                      Your workspace role does not grant document authorization. This workspace renders your personal verified credential details across loaded templates.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <fieldset disabled={isReadOnly} className="space-y-4 text-xs font-sans disabled:opacity-85">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Candidate Full Name</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={currentProfile.fullName}
                    onChange={(e) => handleProfileFieldChange('fullName', e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 pl-8 pr-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                  <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Designated Role</label>
                  <input 
                    type="text" 
                    value={currentProfile.role}
                    onChange={(e) => handleProfileFieldChange('role', e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Department</label>
                  <input 
                    type="text" 
                    value={currentProfile.department}
                    onChange={(e) => handleProfileFieldChange('department', e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Start Date</label>
                  <input 
                    type="date" 
                    value={currentProfile.startDate}
                    onChange={(e) => handleProfileFieldChange('startDate', e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">End Date</label>
                  <input 
                    type="date" 
                    value={currentProfile.endDate}
                    onChange={(e) => handleProfileFieldChange('endDate', e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Stipend Stipulation</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={currentProfile.stipend}
                      onChange={(e) => handleProfileFieldChange('stipend', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 pl-7 pr-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                    />
                    <DollarSign className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Supervisor/Mentor</label>
                  <input 
                    type="text" 
                    value={currentProfile.mentorName}
                    onChange={(e) => handleProfileFieldChange('mentorName', e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Primary Project Accomplished</label>
                <input 
                  type="text" 
                  value={currentProfile.projectName}
                  onChange={(e) => handleProfileFieldChange('projectName', e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                />
              </div>

              {/* Training certificate skills tags listing */}
              {selectedDocType === 'TRAINING_CERTIFICATE' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Curriculum / Tech Stack Certifications (Comma separated)</label>
                  <textarea
                    value={currentProfile.skillsAcquired.join(', ')}
                    onChange={(e) => handleProfileFieldChange('skillsAcquired', e.target.value.split(',').map(s => s.trim()))}
                    rows={2}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100 font-mono"
                  />
                </div>
              )}

              <div className="border-t border-slate-105 dark:border-slate-800 pt-4 space-y-3">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Signing Authorities Details</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Registrar Name</label>
                    <input 
                      type="text" 
                      value={signatoryName}
                      onChange={(e) => setSignatoryName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md p-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Authorization Title</label>
                    <input 
                      type="text" 
                      value={signatoryTitle}
                      onChange={(e) => setSignatoryTitle(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md p-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Dispatch Issue Date</label>
                    <input 
                      type="text" 
                      value={issueDate}
                      onChange={(e) => setIssueDate(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md p-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Document Hash Index</label>
                    <input 
                      type="text" 
                      disabled
                      value={currentProfile.verificationHash.slice(0, 14) + '...'}
                      className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-md p-1.5 text-xs text-slate-450 dark:text-slate-500 outline-none cursor-not-allowed font-mono"
                    />
                  </div>
                </div>
              </div>
            </fieldset>
          </div>

          {/* 3. Dynamic Blockchain verification scanner box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-slate-150 space-y-4">
            <div className="flex items-center space-x-2.5 text-blue-400">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h3 className="text-xs font-black tracking-widest uppercase text-slate-200">
                Ledger Verification Engine
              </h3>
            </div>
            
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Verify signatures globally. Paste any Document ID or secure hash token to authenticate credential validity against CyberBuds operational ledgers.
            </p>

            <div className="flex space-x-1.5">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Paste Hash or ID (e.g. OFR-CB-...)"
                  value={verificationInput}
                  onChange={(e) => setVerificationInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg py-2 pl-8 pr-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                />
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              </div>
              <button
                onClick={() => runVerificationScan(verificationInput)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-2 rounded-lg text-xs tracking-tight transition"
              >
                Scan
              </button>
            </div>

            {/* Simulated verification trace logs output */}
            {verificationStatus !== 'idle' && (
              <div className="bg-black/40 border border-slate-850 p-3 rounded-lg font-mono text-[9px] text-slate-400 space-y-1.5 max-h-36 overflow-y-auto">
                <div className="flex items-center justify-between text-[10px] text-slate-350 border-b border-slate-850 pb-1 mb-1 font-bold">
                  <span>SANDBOX LOGS</span>
                  <RefreshCw className={`h-3 w-3 ${verificationStatus === 'scanning' ? 'animate-spin' : ''}`} />
                </div>
                {hashTrace.map((t, idx) => (
                  <p key={idx} className="truncate leading-normal text-emerald-450">&gt;&gt; {t}</p>
                ))}

                {verificationStatus === 'found' && verifiedRecord && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="border-t border-emerald-950/50 pt-2 mt-2 space-y-1 text-emerald-300"
                  >
                    <div className="flex items-center space-x-1 text-[10px] font-bold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>OFFICIALLY VERIFIED RECORD</span>
                    </div>
                    <p>Candidate: <strong className="text-white">{verifiedRecord.fullName}</strong></p>
                    <p>Role: <span className="text-white">{verifiedRecord.role}</span></p>
                    <p>Dispatch Token: <span className="text-emerald-400 select-all">{verifiedRecord.verificationHash}</span></p>
                    <p className="text-[8px] text-slate-500">Status: Secure Block Verified | CRC Match (100%)</p>
                  </motion.div>
                )}

                {verificationStatus === 'error' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center space-x-1.5 text-rose-400 pt-2"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>No verified record matching ID matches the node ledger database.</span>
                  </motion.div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Real-time dynamic Document Preview (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Quick Toolbar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl p-3 shadow-xs flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-2">
              <Laptop className="h-4 w-4 text-slate-400" />
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">A4 Interactive Display Bounds</span>
            </div>

            <div className="flex items-center space-x-2">
              <button 
                onClick={() => runVerificationScan(currentProfile.docId)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-150 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-1 transition"
                title="Simulate network node validation audit"
              >
                <QrCode className="h-3.5 w-3.5 text-blue-500" />
                <span>Validate Credential</span>
              </button>

              <button 
                onClick={() => handleCopyHash(currentProfile.verificationHash)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-150 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-1 transition"
                title="Copy digital signature hash"
              >
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span>Copy Checksum</span>
              </button>

              <button 
                onClick={handleTriggerPrint}
                className="bg-blue-600 hover:bg-blue-700 text-white py-1.5 px-3 rounded-lg text-xs font-sans font-bold flex items-center space-x-1 transition"
                title="Trigger local print layer layout formatting"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Document</span>
              </button>
            </div>
          </div>

          {/* Interactive Frame Box around the Print A4 Document */}
          <div className="relative bg-slate-100/80 dark:bg-slate-950 p-6 md:p-10 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-inner overflow-x-auto select-none print:p-0 print:border-none print:bg-white flex justify-center">
            
            {/* Watermark Logo behind template */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] dark:opacity-[0.015] pointer-events-none select-none z-0">
              <div className="border-[20px] border-slate-900 rounded-full h-[500px] w-[500px] flex items-center justify-center font-sans font-black text-[120px]">
                CBPL
              </div>
            </div>

            {/* Proportional Render Engine Container */}
            <div 
              id="printed-a4-credential-view"
              className="w-full max-w-[700px] aspect-[1/1.414] bg-white text-slate-900 relative shadow-2xl p-10 md:p-14 border border-slate-300/60 dark:border-none flex flex-col justify-between overflow-hidden text-xs md:text-sm print:shadow-none print:border-none print:p-8"
              style={{ contentVisibility: 'auto' }}
            >
              
              {/* ACCENT GRAPHICS 1: Elegant Corner Colored Triangles / Lines */}
              <div className="absolute top-0 right-0 w-28 h-2.5 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
              {selectedDocType === 'COMPLETION_CERTIFICATE' && (
                <div className="absolute inset-4 border-2 border-amber-500/20 pointer-events-none rounded"></div>
              )}
              {selectedDocType === 'TRAINING_CERTIFICATE' && (
                <div className="absolute inset-4 border-2 border-violet-500/15 pointer-events-none rounded"></div>
              )}

              {/* ACCENT GRAPHICS 2: Golden or Colored geometric framing bounds */}
              <div className="absolute top-0 left-0 w-2.5 h-24 bg-gradient-to-b from-blue-500 to-indigo-500"></div>
              
              {/* TOP HEADER INFO BLOCK */}
              <div className="z-10 flex items-start justify-between border-b pb-6 border-slate-105">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    {/* Dynamic company digital avatar markup */}
                    {orgData.branding.logoUrl ? (
                      <img src={orgData.branding.logoUrl} alt="Logo" className="h-9 w-9 object-contain rounded-lg border p-0.5" />
                    ) : (
                      <div className="h-9 w-9 bg-slate-900 text-white rounded-lg flex items-center justify-center font-sans tracking-tight font-black text-sm">
                        &lt;C/&gt;
                      </div>
                    )}
                    <div>
                      <h2 className="text-sm font-black tracking-tight text-slate-900 uppercase">
                        {orgData.companyName || "CyberBuds Private Limited"}
                      </h2>
                      <p className="text-[8px] md:text-[9px] text-slate-500 tracking-widest uppercase font-mono font-medium leading-none">
                        {orgData.tagline || "Building Solutions. Empowering Futures."}
                      </p>
                    </div>
                  </div>
                  <div className="text-[8px] md:text-[9px] text-slate-400 font-mono uppercase space-y-0.5 leading-tight pt-1">
                    <p>CIN: {orgData.cinNumber || "U72900DL2026PTC384910"}</p>
                    <p>{orgData.address.addressLine1 || "Noida Sector 62"}, {orgData.address.city || "Noida"}, {orgData.address.state || "Uttar Pradesh"}, {orgData.address.country || "India"} - {orgData.address.postalCode || "201301"}</p>
                  </div>
                </div>

                {/* Date and ID Section code */}
                <div className="text-right font-mono text-[9px] md:text-[10px] space-y-1 text-slate-500">
                  <p className="font-bold text-slate-800">DOCUMENT CREDENTIAL</p>
                  <p>Date: <span className="text-slate-900">{issueDate}</span></p>
                  <p>Ref: <span className="text-slate-900 font-bold bg-slate-50 px-1 py-0.5 border select-all">{currentProfile.docId}</span></p>
                </div>
              </div>

              {/* DOCUMENT BODY CORE SWITCH / DYNAMIC RENDER */}
              <div className="my-auto py-4 space-y-5 text-slate-800 z-10 leading-relaxed font-sans">
                
                {/* 1. EXPERIENCE LETTER DETAILS */}
                {selectedDocType === 'EXPERIENCE_LETTER' && (
                  <div className="space-y-4">
                    <h1 className="text-base md:text-lg font-black tracking-widest text-center text-slate-900 uppercase py-1 border-y border-dashed border-slate-200">
                      WORK EXPERIENCE CERTIFICATE
                    </h1>
                    
                    <p className="font-bold pt-2">TO WHOMSOEVER IT MAY CONCERN</p>
                    
                    <p className="text-[11px] md:text-xs">
                      This is to state, certify, and confirm that <strong className="text-slate-950 underline">{currentProfile.fullName}</strong> was engaged with <strong className="text-slate-900">CyberBuds Private Limited</strong> as an active, key contributor in the capacity of <strong>{currentProfile.role}</strong> within our <strong>{currentProfile.department}</strong> division.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      The duration of their employment was from <strong>{currentProfile.startDate}</strong> to <strong>{currentProfile.endDate}</strong>. During this professional corporate tenure, they successfully spearheaded systems optimization tasks with deep attention to code quality, developer velocity, and framework standards.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      Specifically, their core contribution centered on the development and successful deployment of <strong>&ldquo;{currentProfile.projectName}&rdquo;</strong>, which achieved key performance indicators matching high development velocity benchmark criteria.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      We found their conduct to be <strong className="text-slate-950">{currentProfile.conduct}</strong>. They exhibit a high standard of professional ethics, technical maturity, collaborative team spirit, and execution accuracy. We extend our warmest appreciation and wish them remarkable success in all future professional endeavors.
                    </p>
                  </div>
                )}

                {/* 2. INTERNSHIP COMPLETION LETTER DETAILS */}
                {selectedDocType === 'INTERNSHIP_LETTER' && (
                  <div className="space-y-4">
                    <h1 className="text-base md:text-lg font-black tracking-widest text-center text-slate-900 uppercase py-1 border-y border-dashed border-slate-200">
                      INTERNSHIP COMPLETION LETTER
                    </h1>
                    
                    <p className="font-bold pt-2">Dear {currentProfile.fullName},</p>
                    
                    <p className="text-[11px] md:text-xs">
                      Following your successful engagement, we are delighted to formalize other completion milestones of your professional stint as a <strong>{currentProfile.role}</strong> at CyberBuds Private Limited.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      Your internship tenure commenced on <strong>{currentProfile.startDate}</strong> and was completed successfully on <strong>{currentProfile.endDate}</strong>. Throughout this program, you reported directly to your designated supervisor and industry mentor, <strong>{currentProfile.mentorName}</strong>.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      During this learning stint, you successfully mastered and integrated practical workflows covering:
                      <span className="block mt-2 font-mono text-[9px] md:text-[10px] bg-slate-50 p-2 border rounded-md">
                        {currentProfile.skillsAcquired.length > 0 ? currentProfile.skillsAcquired.join(' | ') : 'Modern React Stack, Tailwind Layouts, Systems Optimization Concepts'}
                      </span>
                    </p>

                    <p className="text-[11px] md:text-xs">
                      Your primary research and execution was documented on project <strong>&ldquo;{currentProfile.projectName}&rdquo;</strong>. Your technical competency was backed by a stellar performance metrics score of <strong className="text-emerald-700">{currentProfile.performanceScore}</strong>.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      We validate your energy, collaborative mindset, and rapid learning velocity. We take pride in having mentored you and offer you our highest recommendation for your prospective engineering roles ahead.
                    </p>
                  </div>
                )}

                {/* 3. OFFER LETTER DETAILS */}
                {selectedDocType === 'OFFER_LETTER' && (
                  <div className="space-y-4">
                    <h1 className="text-base md:text-lg font-black tracking-widest text-center text-slate-900 uppercase py-1 border-y border-dashed border-slate-200">
                      OFFER OF INTERNSHIP ENGAGEMENT
                    </h1>
                    
                    <p className="font-bold pt-1 text-[11px] md:text-xs">To,</p>
                    <div className="font-mono text-[10px] bg-slate-50/50 p-2.5 border rounded-lg space-y-0.5 leading-tight">
                      <p className="font-bold text-slate-900 text-xs">{currentProfile.fullName}</p>
                      <p>Email ID: {currentProfile.assignedEmail}</p>
                      <p>Proposed Stream: {currentProfile.department}</p>
                    </div>

                    <p className="text-[11px] md:text-xs">
                      We are highly pleased to extend a formal offer of internship engagement at <strong className="text-slate-950">CyberBuds Private Limited</strong>. You are offered the position of <strong>{currentProfile.role}</strong> starting from <strong>{currentProfile.startDate}</strong>.
                    </p>

                    <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl space-y-1.5 text-[10px] md:text-xs font-sans">
                      <p className="font-bold text-blue-900 text-xs">Primary Terms of Agreement:</p>
                      <ul className="list-disc pl-4 space-y-1 text-blue-990 leading-relaxed font-medium">
                        <li><strong>Compensation/Stipend:</strong> A stipend amount of <strong>{currentProfile.stipend}</strong> will be processed post successful task logs clearance.</li>
                        <li><strong>Supervised Assignment:</strong> You will contribute directly onto <strong>{currentProfile.projectName}</strong> under direct supervisor <strong>{currentProfile.mentorName}</strong>.</li>
                        <li><strong>Intellectual Property:</strong> All technological source codes, designs, and repositories remain proprietary corporate property.</li>
                      </ul>
                    </div>

                    <p className="text-[10px] md:text-[11px] leading-relaxed text-slate-500">
                      To validate acceptances, sign below and submit your documents check file. If you have any inquiries, feel free to contact HR operations at <strong>hr@cyberbuds.in</strong>. We welcome you to the team and hope you build solutions that empower futures.
                    </p>
                  </div>
                )}

                {/* 4. RELIEVING LETTER DETAILS */}
                {selectedDocType === 'RELIEVING_LETTER' && (
                  <div className="space-y-4">
                    <h1 className="text-base md:text-lg font-black tracking-widest text-center text-slate-900 uppercase py-1 border-y border-dashed border-slate-200">
                      OFFICIAL SERVICE RELIEVING ORDER
                    </h1>

                    <p className="font-bold pt-1">TO WHOMSOEVER IT MAY CONCERN</p>

                    <p className="text-[11px] md:text-xs">
                      This constitutes formal confirmation that <strong className="text-slate-950 underline">{currentProfile.fullName}</strong>, who was engaged as a <strong>{currentProfile.role}</strong> in our <strong>{currentProfile.department}</strong>, has been officially relieved of their services after complete compliance with de-provisioning protocols.
                    </p>

                    <p className="text-[11px] md:text-xs">
                      Their official relief date is certified as <strong>{currentProfile.endDate}</strong>. We verify that all core assets (including laptops, database sandboxes, and administrative credentials) have been successfully returned. No outstanding financial, legal, or intellectual liabilities exist.
                    </p>

                    <div className="bg-slate-50 border p-3 rounded-lg leading-snug">
                      <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-1-5">De-provisioning Clearance Check:</p>
                      <table className="w-full font-mono text-[9px] text-slate-600">
                        <tbody>
                          <tr className="border-b border-slate-105">
                            <td className="py-1">System Account State</td>
                            <td className="py-1 text-right text-emerald-600 font-bold">DEACTIVATED & SANITIZED</td>
                          </tr>
                          <tr className="border-b border-slate-105">
                            <td className="py-1">Corporate Directory</td>
                            <td className="py-1 text-right text-emerald-600 font-bold">LEGACY PROTOCOL ACTIVED</td>
                          </tr>
                          <tr>
                            <td className="py-1 pt-1.5">NDA & IP Clearance IP-7</td>
                            <td className="py-1 pt-1.5 text-right text-indigo-600 font-bold">SECURED (CB-IP-7)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <p className="text-[11px] md:text-xs pt-1">
                      Their conduct during service was <strong>{currentProfile.conduct}</strong>. We acknowledge their valuable contributions on <strong>&ldquo;{currentProfile.projectName}&rdquo;</strong> and wish them outstanding professional achievements in their corporate career forward.
                    </p>
                  </div>
                )}

                {/* 5. INTERNSHIP COMPLETION CERTIFICATE DETAILS (LANDSCAPE INSPIRED BUT RENDERED BEAUTIFULLY) */}
                {selectedDocType === 'COMPLETION_CERTIFICATE' && (
                  <div className="border border-double border-amber-500/30 p-4 md:p-6 rounded bg-amber-50/5 flex flex-col items-center text-center space-y-4">
                    <div className="flex justify-center mb-1">
                      <Award className="h-10 w-10 text-amber-500 animate-pulse" />
                    </div>
                    
                    <h1 className="text-xs font-black tracking-widest text-amber-600 uppercase">
                      CyberBuds Academy of Technology
                    </h1>
                    
                    <h2 className="text-base md:text-lg font-black tracking-tight text-slate-900 leading-tight">
                      CERTIFICATE OF INTERNSHIP COMPLETION
                    </h2>

                    <p className="text-[10px] md:text-xs">
                      This outstanding digital credential badge is proudly presented to
                    </p>

                    <p className="text-lg md:text-xl font-serif text-slate-800 underline decoration-double decoration-amber-500 underline-offset-4 tracking-wide font-black">
                      {currentProfile.fullName}
                    </p>

                    <p className="text-[10px] md:text-[11px] leading-relaxed max-w-lg">
                      For meritorious and outstanding performance as a <strong>{currentProfile.role}</strong> within our specialized <strong>{currentProfile.department}</strong>. Their professional engagement timeline spanned from <strong>{currentProfile.startDate}</strong> to <strong>{currentProfile.endDate}</strong>.
                    </p>

                    <div className="flex items-center space-x-1 justify-center bg-amber-50 border border-amber-200/50 px-3 py-1.5 rounded text-[10px] text-amber-805">
                      <Sparkles className="h-3 w-3 text-amber-500 shrink-0" />
                      <span>Distinction Achieved on Project <strong>&ldquo;{currentProfile.projectName}&rdquo;</strong></span>
                    </div>
                  </div>
                )}

                {/* 6. TRAINING ACHIEVEMENT CERTIFICATE DETAILS */}
                {selectedDocType === 'TRAINING_CERTIFICATE' && (
                  <div className="border border-double border-violet-500/30 p-4 md:p-6 rounded bg-violet-50/5 flex flex-col items-center text-center space-y-4">
                    <div className="flex justify-center">
                      <BookOpen className="h-10 w-10 text-violet-500 shrink-0" />
                    </div>

                    <h1 className="text-xs font-black tracking-widest text-violet-600 uppercase">
                      Corporate Learning & Capability Division
                    </h1>

                    <h2 className="text-sm md:text-md font-sans tracking-tight text-slate-800 leading-tight">
                      This is to certify that
                    </h2>

                    <p className="text-base md:text-lg font-sans tracking-tight font-black text-slate-950">
                      {currentProfile.fullName}
                    </p>

                    <p className="text-[11px] md:text-[11px] leading-relaxed max-w-lg">
                      Has successfully undergone rigorous trainee instruction and satisfied full competency evaluations for:
                    </p>

                    {/* Skills pills panel */}
                    <div className="flex flex-wrap gap-1.5 justify-center max-w-md pt-1 pb-1">
                      {currentProfile.skillsAcquired.map((skill, index) => (
                        <span key={index} className="bg-violet-50 text-violet-700 border border-violet-200/50 text-[9px] font-mono px-2 py-0.5 rounded-full">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="text-[10px] text-slate-500 font-medium leading-normal">
                      The course was conducted safely online between <span className="text-slate-900 font-bold">{currentProfile.startDate}</span> and <span className="text-slate-900 font-bold">{currentProfile.endDate}</span> directly under direct program supervision of registrar <strong>{currentProfile.mentorName}</strong>.
                    </p>
                  </div>
                )}

              </div>

              {/* BOTTOM FOOTER SECTION (SIGNATURE, SEAL, VERIFICATION & SECURITY GRID) */}
              <div className="border-t pt-5 border-slate-105 flex items-end justify-between text-[10px] text-slate-500 leading-tight z-10 font-sans">
                
                {/* Authority Signature */}
                <div className="space-y-1.5 border-r pr-6 border-slate-150 shrink-0 select-none">
                  {/* Styled CSS SVG dynamic simulation script matching signatoryName */}
                  <div className="h-10 flex items-end pb-1 relative justify-center">
                    {selectedDocType === 'OFFER_LETTER' && orgData.documents.directorSignatureUrl ? (
                      <img src={orgData.documents.directorSignatureUrl} alt="Director Sig" className="h-10 object-contain mx-auto mix-blend-multiply dark:mix-blend-normal" />
                    ) : orgData.documents.hrSignatureUrl ? (
                      <img src={orgData.documents.hrSignatureUrl} alt="HR Sig" className="h-10 object-contain mx-auto mix-blend-multiply dark:mix-blend-normal" />
                    ) : (
                      <>
                        <span className="font-serif italic text-base font-bold text-indigo-700/80 -rotate-3 select-none pointer-events-none">
                          {signatoryName}
                        </span>
                        {/* Abstract sign lines behind */}
                        <svg className="absolute bottom-1 w-24 h-4 opacity-40 pointer-events-none" viewBox="0 0 100 10">
                          <path d="M5,8 Q35,1 40,7 T95,5" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </>
                    )}
                  </div>
                  <div className="space-y-0.5 font-sans">
                    <p className="font-bold text-slate-800 uppercase text-[9px] tracking-tight">{signatoryName}</p>
                    <p className="text-[8px] text-slate-400">{signatoryTitle}</p>
                    <p className="text-[8px] text-slate-400">{orgData.companyName || "CyberBuds"} HR Admin Operations</p>
                  </div>
                </div>

                {/* Secure Seal SVG and stamp */}
                <div className="flex items-center space-x-3 max-w-[55%]">
                  {orgData.documents.companySealUrl ? (
                    <img src={orgData.documents.companySealUrl} alt="Company Seal" className="h-14 w-14 object-contain" />
                  ) : (
                    <div className="relative h-14 w-14 flex items-center justify-center shrink-0">
                      {/* Circle corporate stamp */}
                      <div className="absolute inset-0 rounded-full border-2 border-dashed border-indigo-700/25 flex items-center justify-center animate-[spin_60s_linear_infinite]"></div>
                      <div className="absolute inset-1 rounded-full border border-indigo-700/60 flex items-center justify-center">
                        <div className="text-[5px] text-indigo-805 uppercase tracking-widest font-mono text-center leading-none font-bold scale-90">
                          CYBERBUDS<br />SEAL
                        </div>
                      </div>
                      {/* Ribbon background vector stamp SVG inside */}
                      <Award className="h-6 w-6 text-indigo-600/40 absolute" strokeWidth="1.5" />
                    </div>
                  )}

                  {/* Public security cryptographic hash verification line */}
                  <div className="space-y-1 text-left font-mono text-[8px] md:text-[9px] text-slate-400 truncate">
                    <p className="font-bold text-slate-700">BLOCK STATS SIGNATURE</p>
                    <p className="truncate">Hash: <span className="font-bold text-slate-800 select-all">{currentProfile.verificationHash}</span></p>
                    <p>Secured via Private Node SSL SHA-256</p>
                    <p className="text-[7px] text-slate-500 max-w-[210px] truncate">
                      Verify: <span className="underline select-all text-blue-500">{(orgData.websiteUrl || "https://cyberbuds.in").replace(/\/$/, "")}/verify/{currentProfile.verificationHash.slice(0, 8)}</span>
                    </p>
                  </div>
                </div>

                {/* Micro Scan Verification Emblem */}
                <div 
                  onClick={() => setShowQRModal(currentProfile.docId)}
                  className="cursor-pointer border border-slate-200 p-1.5 rounded-lg hover:bg-slate-50 transition shrink-0 bg-white"
                  title="Click to zoom verification QR code"
                >
                  <div className="h-10 w-10 relative flex items-center justify-center">
                    <QrCode className="h-8 w-8 text-slate-800" />
                    {/* Scanning live visual indicator */}
                    <div className="absolute inset-x-0 top-1 h-0.5 bg-emerald-500 animate-[bounce_2.5s_infinite]"></div>
                  </div>
                  <p className="text-[6px] font-mono text-center text-slate-400 font-bold tracking-widest leading-none pt-0.5 uppercase">SCAN SECURE</p>
                </div>

              </div>

            </div>
          </div>
          
          {/* Complete document history ledger logs table */}
          {!isReadOnly && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-205 dark:border-slate-800 p-5 mt-4 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <History className="h-4.5 w-4.5 text-slate-500" />
                  <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase">
                    Issued Credentials Ledger Registry
                  </h3>
                </div>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2.5 py-1 rounded">
                  Total Logs: {issuedLogs.length} Records
                </span>
              </div>

              <div className="overflow-x-auto text-xs font-sans">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
                      <th className="pb-2 text-center w-10">#</th>
                      <th className="pb-2">Document ID</th>
                      <th className="pb-2">Recipient</th>
                      <th className="pb-2">Position / Stream</th>
                      <th className="pb-2">Ledger Date</th>
                      <th className="pb-2 text-right">Verification Code</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-105 dark:divide-slate-800 font-medium">
                    {issuedLogs.map((l, index) => {
                      const matchedType = TEMPLATES.find(t => t.id === l.docType);
                      const labelColor = getAccentColorStyle(l.docType);
                      return (
                        <tr 
                          key={l.docId} 
                          className={`hover:bg-slate-50/50 dark:hover:bg-slate-850/20 cursor-pointer ${
                            currentProfile.docId === l.docId ? 'bg-slate-102/50 dark:bg-slate-850/15' : ''
                          }`}
                          onClick={() => {
                            setSelectedDocType(l.docType);
                            // Ensure we restore/update full profile state for active preview
                          }}
                        >
                          <td className="py-2.5 text-center text-slate-400 font-mono text-[10px]">{index + 1}</td>
                          <td className="py-2.5 font-mono font-bold text-slate-800 dark:text-slate-200 select-all">{l.docId}</td>
                          <td className="py-2.5 font-semibold text-slate-900 dark:text-slate-100">{l.fullName}</td>
                          <td className="py-2.5">
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-mono leading-none ${labelColor.badge}`}>
                              {matchedType?.shortName || l.docType}
                            </span>
                          </td>
                          <td className="py-2.5 text-slate-500 font-mono text-[10px]">{l.issuedDate}</td>
                          <td className="py-2.5 text-right font-mono text-[10px] text-blue-600 dark:text-blue-400">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyHash(l.verificationHash);
                              }}
                              className="hover:underline font-bold"
                            >
                              {l.verificationHash.slice(0, 10)}...
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* POPUP 1: Enroll/Register Candidate Modal */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
          >
            <div className="p-6 bg-slate-50 dark:bg-slate-950 border-b dark:border-slate-850 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black uppercase text-slate-800 dark:text-slate-200 tracking-wider">
                  Enroll New Candidate Metadata
                </h3>
                <p className="text-[10px] text-slate-405">Configure parameters in local HR sandbox schema structure</p>
              </div>
              <button
                onClick={() => setIsCreatingNew(false)}
                className="h-7 w-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-150 inline-flex items-center justify-center text-xs dark:text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewProfileSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1.5 ">Select Target Document Template</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {TEMPLATES.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNewFormType(t.id)}
                      className={`text-[10px] font-bold p-2 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 text-center ${
                        newFormType === t.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-900/30' 
                          : 'border-slate-200 dark:border-slate-850 text-slate-500'
                      }`}
                    >
                      {t.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* SEARCH & AUTO-PREFILL CANDIDATE DROPDOWN */}
              <div className="relative border-t dark:border-slate-850 pt-3" ref={candidateSearchRef}>
                <label className="block text-[10px] font-black uppercase text-slate-450 dark:text-slate-400 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    <span>Search & Auto-Prefill Candidate</span>
                  </span>
                  {selectedCandidateId && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCandidateId(null);
                        setCandidateSearchQuery('');
                        setNewFormValues({
                          fullName: '',
                          role: '',
                          department: '',
                          stipend: '₹35,000 / Month',
                          startDate: '2026-06-01',
                          endDate: '2026-09-01',
                          mentorName: 'Sarah Sengupta',
                          skills: '',
                          projectName: ''
                        });
                        triggerToast('Reset form fields.');
                      }}
                      className="text-[9px] text-red-500 hover:underline font-bold lowercase tracking-normal"
                    >
                      Clear Selection
                    </button>
                  )}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search candidate by Name, Email or ID (e.g. Rohan)..."
                    value={candidateSearchQuery}
                    onChange={(e) => {
                      setCandidateSearchQuery(e.target.value);
                      setShowCandidateDropdown(true);
                    }}
                    onFocus={() => setShowCandidateDropdown(true)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2.5 pl-8 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 transition"
                  />
                  <Search className="absolute left-2.5 top-3 h-3.5 w-3.5 text-slate-400" />
                </div>

                {showCandidateDropdown && (
                  <ul className="absolute z-50 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white dark:bg-slate-950 border dark:border-slate-800 rounded-xl shadow-2xl py-1 divide-y dark:divide-slate-900 divide-slate-100">
                    {allCandidates.filter(cand => 
                      cand.fullName.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
                      cand.email.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
                      cand.id.toLowerCase().includes(candidateSearchQuery.toLowerCase())
                    ).length === 0 ? (
                      <li className="p-3 text-[10px] text-slate-400 text-center">No matching candidates found</li>
                    ) : (
                      allCandidates.filter(cand => 
                        cand.fullName.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
                        cand.email.toLowerCase().includes(candidateSearchQuery.toLowerCase()) ||
                        cand.id.toLowerCase().includes(candidateSearchQuery.toLowerCase())
                      ).map(cand => (
                        <li 
                          key={cand.id}
                          onClick={() => {
                            setSelectedCandidateId(cand.id);
                            setCandidateSearchQuery(cand.fullName);
                            setNewFormValues({
                              fullName: cand.fullName,
                              role: cand.role,
                              department: cand.department,
                              stipend: cand.stipend,
                              startDate: cand.startDate,
                              endDate: cand.endDate,
                              mentorName: cand.mentorName,
                              skills: cand.skills,
                              projectName: cand.projectName
                            });
                            setShowCandidateDropdown(false);
                            triggerToast(`Pulled secure HR sandbox metadata for ${cand.fullName}`);
                          }}
                          className={`p-2 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer flex items-center justify-between text-left transition ${
                            selectedCandidateId === cand.id ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <span className="font-extrabold text-xs text-slate-800 dark:text-slate-200">{cand.fullName}</span>
                              <span className="text-[9px] font-bold bg-blue-105 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-1.5 py-0.5 rounded">{cand.id}</span>
                            </div>
                            <span className="block text-[10px] text-slate-400 dark:text-slate-500">{cand.email}</span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[10px] font-bold text-slate-600 dark:text-slate-350">{cand.role}</span>
                            <span className="block text-[9px] text-slate-400">{cand.department}</span>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 border-t dark:border-slate-850 pt-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Recipient Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Arjun Dev"
                    value={newFormValues.fullName}
                    onChange={(e) => setNewFormValues(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Recipient Role / Designation</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Associate QA Intern"
                    value={newFormValues.role}
                    onChange={(e) => setNewFormValues(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Corporate Department</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Quality Assurance"
                    value={newFormValues.department}
                    onChange={(e) => setNewFormValues(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Stipend Designation</label>
                  <input 
                    type="text" 
                    value={newFormValues.stipend}
                    onChange={(e) => setNewFormValues(prev => ({ ...prev, stipend: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    value={newFormValues.startDate}
                    onChange={(e) => setNewFormValues(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">End Date</label>
                  <input 
                    type="date" 
                    value={newFormValues.endDate}
                    onChange={(e) => setNewFormValues(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Curriculum Skills (Comma separated - Training Certificate)</label>
                <input 
                  type="text" 
                  placeholder="e.g. AWS Security, IAM Roles, Docker Containerization"
                  value={newFormValues.skills}
                  onChange={(e) => setNewFormValues(prev => ({ ...prev, skills: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Key Completed Project Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. AWS SRE Automation Framework"
                  value={newFormValues.projectName}
                  onChange={(e) => setNewFormValues(prev => ({ ...prev, projectName: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-lg p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500 dark:text-slate-100"
                />
              </div>

              <div className="pt-4 border-t dark:border-slate-850 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-150 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-350 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-md transition"
                >
                  Validate & Enroll
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}

      {/* POPUP 2: QR Code Expanded verification info Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl relative"
          >
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setShowQRModal(null)}
                className="h-7 w-7 rounded-full bg-slate-100 hover:bg-slate-150 inline-flex items-center justify-center text-xs text-slate-500 dark:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-center font-black text-slate-800 dark:text-slate-105 uppercase tracking-widest text-xs">
                QR Credential Pass
              </div>

              <div className="h-48 w-48 bg-slate-50 dark:bg-slate-955 rounded-2xl mx-auto flex items-center justify-center border p-5 relative">
                <QrCode className="h-40 w-40 text-slate-900" />
                <div className="absolute inset-y-4 w-0.5 bg-emerald-500 animate-[bounce_3s_infinite]"></div>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
                  CyberBuds Private Limited
                </h4>
                <p className="text-[10px] text-slate-450 dark:text-slate-400">
                  Secured Certificate ID Verification Router node:
                </p>
                <div className="bg-slate-100 dark:bg-slate-950 p-2.5 border rounded-lg text-xs tracking-wide">
                  <p className="font-mono text-blue-600 dark:text-blue-405 font-bold uppercase">{currentProfile.docId}</p>
                  <p className="text-[9px] text-slate-400 mt-1 truncate">Hash MD5: {currentProfile.verificationHash}</p>
                </div>
              </div>

              <div className="pt-2 text-[9px] text-slate-405 border-t dark:border-slate-850 flex items-center justify-center space-x-1">
                <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Verified root node status online (100% Secure)</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};
