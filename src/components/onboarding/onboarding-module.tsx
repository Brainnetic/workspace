"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { useOrganization } from '@/context/organization-context';
import { OnboardingProfile, OnboardingStage, EmploymentType, OnboardingFormDetails, VerificationDetails, OfferDetails, JoiningChecklist, InternDetails, EmployeeDetails, OnboardingTimelineEvent } from '@/types/onboarding.types';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';
import { logActivityNotification } from '@/lib/activity';
import { createNewUserInAuth } from '@/lib/firebase/secondary-auth';
import { 
  Check, X, User, Phone, Mail, Briefcase, Calendar, Building, CreditCard, 
  FileText, UploadCloud, ShieldCheck, Award, PenTool, Bell, FileSignature, 
  Plus, Search, Trash2, Users, Settings, Activity, ChevronDown, BookOpen, 
  Printer, CheckCircle, GraduationCap, Laptop, MapPin, Sparkles, Send,
  Pencil, Edit
} from 'lucide-react';

const STATIC_CANDIDATES: OnboardingProfile[] = [
  {
    id: 'cand-1',
    fullName: 'Arjun Mehta',
    email: 'arjun.mehta99@gmail.com',
    stage: 'VERIFICATION',
    employmentType: 'INTERN',
    appliedDate: '2026-05-10',
    forms: {
      fullName: 'Arjun Mehta',
      email: 'arjun.mehta99@gmail.com',
      phone: '+91 98765 43210',
      dob: '2004-08-15',
      gender: 'Male',
      bloodGroup: 'O+',
      emergencyName: 'Ramesh Mehta',
      emergencyRelation: 'Father',
      emergencyPhone: '+91 98765 43211',
      currentAddress: 'A-402, Shanti Vihar, Pune, MH, 411001',
      permanentAddress: 'A-402, Shanti Vihar, Pune, MH, 411001',
      degree: 'B.Tech Computer Science',
      collegeName: 'COEP Pune',
      gradYear: '2025',
      cgpaPercentage: '9.2 CGPA',
      skills: 'React, Next.js, Node.js, Firebase',
      previousCompany: 'None',
      previousDuration: '0',
      previousDesignation: 'Student',
      bankName: 'ICICI Bank',
      accountNumber: '987654321025',
      ifscCode: 'ICIC0001042',
      holderName: 'Arjun Mehta',
      aadhaarNumber: '4234-5678-9012',
      panNumber: 'BJZPM4321F',
      idProofName: 'aadhaar_card_scan.pdf',
      resumeName: 'arjun_cs_resume.pdf',
      educationCertificateName: 'grad_transcripts.pdf'
    },
    verification: {
      aadhaarStatus: 'PENDING',
      panStatus: 'PENDING',
      resumeStatus: 'VERIFIED',
      educationStatus: 'PENDING',
      overallStatus: 'PENDING'
    },
    offer: {
      offeredRole: 'Software Engineer Intern',
      compensation: '₹35,000 / month',
      joiningDate: '2026-06-01',
      employmentType: 'INTERN',
      internshipDurationMonths: 6,
      offerStatus: 'DRAFT',
      templateType: 'INTERN_STIPEND'
    },
    checklist: {
      accountCreated: false,
      assignedEmail: '',
      welcomeKitSent: false,
      deviceAllocated: 'None',
      policyAcknowledged: false,
      assignedTrainingId: 'course-1'
    },
    internDetails: {
      universityDetails: 'COEP Pune',
      mentorId: 'man-1',
      mentorName: 'Rajdeep Sen',
      evaluationCompleted: false,
      completionCertificateIssued: false
    },
    timeline: [
      { id: 't-1', stage: 'APPLICANT', timestamp: '2026-05-10 10:30', message: 'Candidate added to Cyberbuds onboarding tracker.', updatedBy: 'System' },
      { id: 't-2', stage: 'SELECTED', timestamp: '2026-05-12 14:15', message: 'Shortlisted after interview round.', updatedBy: 'Rajdeep Sen' },
      { id: 't-3', stage: 'DOCUMENTATION_PENDING', timestamp: '2026-05-14 09:00', message: 'Requested onboarding details.', updatedBy: 'HR System' },
      { id: 't-4', stage: 'VERIFICATION', timestamp: '2026-05-15 11:42', message: 'Onboarding forms and files submitted by candidate.', updatedBy: 'Arjun Mehta' }
    ]
  },
  {
    id: 'cand-2',
    fullName: 'Priya Sharma',
    email: 'priya_sharma_delhi@gmail.com',
    stage: 'OFFER_RELEASED',
    employmentType: 'FULL_TIME',
    appliedDate: '2026-05-08',
    forms: {
      fullName: 'Priya Sharma',
      email: 'priya_sharma_delhi@gmail.com',
      phone: '+91 88776 55443',
      dob: '2001-04-12',
      gender: 'Female',
      bloodGroup: 'B+',
      emergencyName: 'Sunita Sharma',
      emergencyRelation: 'Mother',
      emergencyPhone: '+91 88776 55444',
      currentAddress: 'H-54, Lajpat Nagar, New Delhi, DL, 110024',
      permanentAddress: 'H-54, Lajpat Nagar, New Delhi, DL, 110024',
      degree: 'MCA Information Technology',
      collegeName: 'Delhi University',
      gradYear: '2023',
      cgpaPercentage: '85%',
      skills: 'TypeScript, React Native, Tailwind v4, Figma',
      previousCompany: 'ByteCraft Solutions',
      previousDuration: '2 Years',
      previousDesignation: 'Associate Ui Developer',
      bankName: 'HDFC Bank',
      accountNumber: '401255442110',
      ifscCode: 'HDFC0000045',
      holderName: 'Priya Sharma',
      aadhaarNumber: '8901-2345-6789',
      panNumber: 'CHJPM8812F',
      idProofName: 'aadhaar_card.pdf',
      resumeName: 'priya_ui_resume.pdf',
      educationCertificateName: 'mca_degree.pdf'
    },
    verification: {
      aadhaarStatus: 'VERIFIED',
      panStatus: 'VERIFIED',
      resumeStatus: 'VERIFIED',
      educationStatus: 'VERIFIED',
      overallStatus: 'VERIFIED'
    },
    offer: {
      offeredRole: 'Frontend Engineer',
      compensation: '₹8,50,000 LPA',
      joiningDate: '2026-06-15',
      employmentType: 'FULL_TIME',
      offerStatus: 'SENT',
      templateType: 'STANDARD_OFFER',
      emailedAt: '2026-05-18 10:00'
    },
    checklist: {
      accountCreated: false,
      assignedEmail: '',
      welcomeKitSent: false,
      deviceAllocated: 'None',
      policyAcknowledged: false,
      assignedTrainingId: 'course-2'
    },
    employeeDetails: {
      probationDurationMonths: 3,
      probationStatus: 'UNDER_PROBATION',
      departmentHierarchy: 'Engineering > Frontend Team',
      payrollStatus: 'SETUP_PENDING'
    },
    timeline: [
      { id: 't-1', stage: 'APPLICANT', timestamp: '2026-05-08', message: 'Applied for Frontend role.', updatedBy: 'System' },
      { id: 't-2', stage: 'SELECTED', timestamp: '2026-05-11', message: 'Cleared design round successfully.', updatedBy: 'Rajdeep Sen' },
      { id: 't-3', stage: 'VERIFICATION', timestamp: '2026-05-14', message: 'Submitted verification files.', updatedBy: 'Priya Sharma' },
      { id: 't-4', stage: 'OFFER_RELEASED', timestamp: '2026-05-18', message: 'Offer letter issued; awaiting signature.', updatedBy: 'Admin Team' }
    ]
  },
  {
    id: 'cand-3',
    fullName: 'Rohan Deshmukh',
    email: 'rohan.desh@outlook.com',
    stage: 'JOINED',
    employmentType: 'FULL_TIME',
    appliedDate: '2026-05-01',
    forms: {
      fullName: 'Rohan Deshmukh',
      email: 'rohan.desh@outlook.com',
      phone: '+91 77665 44332',
      dob: '1999-11-20',
      gender: 'Male',
      bloodGroup: 'A+',
      emergencyName: 'Alka Deshmukh',
      emergencyRelation: 'Spouse',
      emergencyPhone: '+91 77665 44331',
      currentAddress: 'Row House 4, Park Avenue, Baner, Pune, MH, 411045',
      permanentAddress: 'Row House 4, Park Avenue, Baner, Pune, MH, 411045',
      degree: 'B.E. Electronics & TC',
      collegeName: 'Vellore Institute of Technology',
      gradYear: '2021',
      cgpaPercentage: '8.8 CGPA',
      skills: 'Golang, AWS, Docker, Kubernetes',
      previousCompany: 'IndieTech Labs',
      previousDuration: '4 Years',
      previousDesignation: 'Software Developer L2',
      bankName: 'State Bank of India',
      accountNumber: '345678123490',
      ifscCode: 'SBIN0004512',
      holderName: 'Rohan Deshmukh',
      aadhaarNumber: '1122-3344-5566',
      panNumber: 'DFGPM9901R',
      idProofName: 'aadhaar_back_front.pdf',
      resumeName: 'rohan_backend_dev.pdf',
      educationCertificateName: 'degree_VIT.pdf'
    },
    verification: {
      aadhaarStatus: 'VERIFIED',
      panStatus: 'VERIFIED',
      resumeStatus: 'VERIFIED',
      educationStatus: 'VERIFIED',
      overallStatus: 'VERIFIED'
    },
    offer: {
      offeredRole: 'Backend Engineer L3',
      compensation: '₹14,50,000 LPA',
      joiningDate: '2026-05-25',
      employmentType: 'FULL_TIME',
      offerStatus: 'ACCEPTED',
      signatureData: 'Rohan Deshmukh',
      signedAt: '2026-05-20 15:30',
      templateType: 'STANDARD_OFFER'
    },
    checklist: {
      accountCreated: true,
      assignedEmail: 'rohan.deshmukh@cyberbuds.in',
      welcomeKitSent: true,
      deviceAllocated: 'Laptop-MacBook Pro 14"',
      policyAcknowledged: true,
      assignedTrainingId: 'course-3'
    },
    employeeDetails: {
      probationDurationMonths: 6,
      probationStatus: 'UNDER_PROBATION',
      departmentHierarchy: 'Engineering > Backend Services',
      payrollStatus: 'ACTIVE'
    },
    timeline: [
      { id: 't-1', stage: 'APPLICANT', timestamp: '2026-05-01', message: 'Direct referral.', updatedBy: 'System' },
      { id: 't-2', stage: 'VERIFICATION', timestamp: '2026-05-10', message: 'Verified credentials.', updatedBy: 'Manager' },
      { id: 't-3', stage: 'OFFER_RELEASED', timestamp: '2026-05-15', message: 'Offer released.', updatedBy: 'Admin' },
      { id: 't-4', stage: 'JOINED', timestamp: '2026-05-20', message: 'Offer accepted; onboarding checklist in progress.', updatedBy: 'Rohan Deshmukh' }
    ]
  }
];

export const OnboardingModule: React.FC = () => {
  const { profile } = useAuth();
  const { orgData } = useOrganization();
  const [candidates, setCandidates] = useState<OnboardingProfile[]>([]);

  // Compute actual corporate domain dynamically from organization profile setting
  const emailDomain = React.useMemo(() => {
    if (!orgData || !orgData.websiteUrl) return 'cyberbuds.in';
    try {
      const url = orgData.websiteUrl.trim();
      const fullUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
      const hostname = new URL(fullUrl).hostname;
      return hostname.startsWith('www.') ? hostname.substring(4) : hostname;
    } catch (e) {
      return 'cyberbuds.in';
    }
  }, [orgData]);
  const [selectedCandidate, setSelectedCandidate] = useState<OnboardingProfile | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'info' | 'verify' | 'offer' | 'checklist' | 'specialized'>('info');

  const [isEditingSelfForms, setIsEditingSelfForms] = useState(false);
  const [lastLoadedProfileId, setLastLoadedProfileId] = useState<string | null>(null);
  
  const [isAdminEditing, setIsAdminEditing] = useState(false);
  const [adminEditForm, setAdminEditForm] = useState<any>({
    fullName: '',
    email: '',
    stage: 'SELECTED',
    employmentType: 'INTERN',
    forms: {
      fullName: '', email: '', phone: '', dob: '', gender: 'Male', bloodGroup: 'B+',
      emergencyName: '', emergencyRelation: '', emergencyPhone: '', currentAddress: '', permanentAddress: '',
      degree: '', collegeName: '', gradYear: '', cgpaPercentage: '', skills: '',
      previousCompany: '', previousDuration: '', previousDesignation: '',
      bankName: '', accountNumber: '', ifscCode: '', holderName: '',
      aadhaarNumber: '', panNumber: '', idProofName: '', resumeName: '', educationCertificateName: ''
    }
  });

  // Directory filters
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | OnboardingStage>('ALL');
  const [roleFilter, setRoleFilter] = useState<'ALL' | EmploymentType>('ALL');

  // Candidate Create Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCandName, setNewCandName] = useState('');
  const [newCandEmail, setNewCandEmail] = useState('');
  const [newCandType, setNewCandType] = useState<EmploymentType>('INTERN');

  // Candidate Self Onboarding View triggers
  const [myFormStep, setMyFormStep] = useState<number>(1);
  const [myFormsData, setMyFormsData] = useState<OnboardingFormDetails>({
    fullName: profile?.displayName || '',
    email: profile?.email || '',
    phone: '', dob: '', gender: 'Male', bloodGroup: 'B+',
    emergencyName: '', emergencyRelation: '', emergencyPhone: '',
    currentAddress: '', permanentAddress: '',
    degree: '', collegeName: '', gradYear: '', cgpaPercentage: '',
    skills: '', previousCompany: '', previousDuration: '', previousDesignation: '',
    bankName: '', accountNumber: '', ifscCode: '', holderName: '',
    aadhaarNumber: '', panNumber: '', idProofName: '', resumeName: '', educationCertificateName: ''
  });
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);

  // Verification review states
  const [aadhaarVer, setAadhaarVer] = useState<VerificationStatus>('PENDING');
  const [panVer, setPanVer] = useState<VerificationStatus>('PENDING');
  const [resumeVer, setResumeVer] = useState<VerificationStatus>('PENDING');
  const [degreeVer, setDegreeVer] = useState<VerificationStatus>('PENDING');
  const [verificationNotes, setVerificationNotes] = useState('');

  // Offer Letter Generation form states
  const [offeredRole, setOfferedRole] = useState('Full Stack Developer');
  const [compensation, setCompensation] = useState('₹45,000 / month');
  const [joiningDate, setJoiningDate] = useState('2026-06-10');
  const [durationMonths, setDurationMonths] = useState(6);
  const [offerTemplate, setOfferTemplate] = useState<'STANDARD_OFFER' | 'INTERN_STIPEND' | 'EXECUTIVE_CONTRACT'>('INTERN_STIPEND');
  const [signatureText, setSignatureText] = useState('');
  const [smtpLogs, setSmtpLogs] = useState<string[]>([]);

  // Checklist updates
  const [checklistEmail, setChecklistEmail] = useState('');
  const [checklistPassword, setChecklistPassword] = useState('');
  const [checklistDevice, setChecklistDevice] = useState('Apple MacBook Pro 14"');
  const [assignedTraining, setAssignedTraining] = useState('course-1');
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const [provisionSuccessMsg, setProvisionSuccessMsg] = useState<string | null>(null);

  // Intern Specialized Evaluation
  const [internDuration, setInternDuration] = useState(6);
  const [internUniversity, setInternUniversity] = useState('');
  const [internMentor, setInternMentor] = useState('Rajdeep Sen');
  const [evalTech, setEvalTech] = useState(8);
  const [evalComm, setEvalComm] = useState(8);
  const [evalCompl, setEvalCompl] = useState(9);
  const [evalFeedback, setEvalFeedback] = useState('');
  const [completionCertificateHash, setCompletionCertificateHash] = useState('');

  // Employee Specialized Info
  const [empProbation, setEmpProbation] = useState(6);
  const [empProbationStatus, setEmpProbationStatus] = useState<'UNDER_PROBATION' | 'PROBATION_PASSED' | 'PROBATION_EXTENDED'>('UNDER_PROBATION');
  const [empHierarchy, setEmpHierarchy] = useState('Engineering > Core Development');
  const [empPayrollChecked, setEmpPayrollChecked] = useState(false);

  // Firestore Sync & Initial Seed fallback
  useEffect(() => {
    const collName = 'onboardings';
    const unsubscribe = onSnapshot(collection(db, collName), (snapshot) => {
      const list: OnboardingProfile[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ ...docSnap.data() } as OnboardingProfile);
      });

      if (list.length === 0) {
        // Trigger seed since empty
        seedDatabase();
      } else {
        setCandidates(list);
        setLoadingWorkspace(false);
      }
    }, (error) => {
       handleFirestoreError(error, OperationType.LIST, collName);
    });

    return () => unsubscribe();
  }, []);

  // Sync candidate forms data when candidate profile loads
  useEffect(() => {
    const matchedProfile = candidates.find(c => c.email === profile?.email || c.checklist?.assignedEmail === profile?.email);
    if (matchedProfile && matchedProfile.id !== lastLoadedProfileId) {
      if (matchedProfile.forms) {
        setMyFormsData({
          ...matchedProfile.forms
        });
      }
      setLastLoadedProfileId(matchedProfile.id);
    }
  }, [candidates, profile, lastLoadedProfileId]);

  const seedDatabase = async () => {
    try {
      const batch = writeBatch(db);
      STATIC_CANDIDATES.forEach((cand) => {
        const docRef = doc(db, 'onboardings', cand.id);
        batch.set(docRef, cand);
      });
      await batch.commit();
      setCandidates(STATIC_CANDIDATES);
      setLoadingWorkspace(false);
    } catch (err) {
      console.error('Failed to seed default onboarding data:', err);
      setLoadingWorkspace(false);
    }
  };

  // Safe candidate picker
  const handleSelectCandidate = (cand: OnboardingProfile) => {
    setSelectedCandidate(cand);
    setIsAdminEditing(false);
    setAadhaarVer(cand.verification?.aadhaarStatus || 'PENDING');
    setPanVer(cand.verification?.panStatus || 'PENDING');
    setResumeVer(cand.verification?.resumeStatus || 'PENDING');
    setDegreeVer(cand.verification?.educationStatus || 'PENDING');
    setVerificationNotes(cand.verification?.notes || '');

    setOfferedRole(cand.offer?.offeredRole || 'Software Engineer');
    setCompensation(cand.offer?.compensation || '₹40,000 / month');
    setJoiningDate(cand.offer?.joiningDate || '2026-06-15');
    setOfferTemplate(cand.offer?.templateType || 'INTERN_STIPEND');
    setDurationMonths(cand.offer?.internshipDurationMonths || 6);

    // Default the assigned email to lowercase format based on candidate name and dynamic organization domain
    const defaultEmail = cand.checklist?.assignedEmail || `${cand.fullName.toLowerCase().replace(/\s+/g, '.')}@${emailDomain}`;
    setChecklistEmail(defaultEmail);
    setChecklistPassword(cand.checklist?.assignedPassword || '');
    setChecklistDevice(cand.checklist?.deviceAllocated || 'Apple MacBook Pro 14"');
    setAssignedTraining(cand.checklist?.assignedTrainingId || 'course-1');
    setProvisionError(null);
    setProvisionSuccessMsg(cand.checklist?.accountCreated ? 'Corporate credentials active and verified.' : null);

    if (cand.employmentType === 'INTERN') {
      setInternDuration(cand.offer?.internshipDurationMonths || 6);
      setInternUniversity(cand.forms?.collegeName || '');
      setInternMentor(cand.internDetails?.mentorName || 'Rajdeep Sen');
      setEvalTech(cand.internDetails?.evaluationScore?.technical || 8);
      setEvalComm(cand.internDetails?.evaluationScore?.communication || 8);
      setEvalCompl(cand.internDetails?.evaluationScore?.completion || 9);
      setEvalFeedback(cand.internDetails?.evaluationScore?.feedback || '');
    } else {
      setEmpProbation(cand.employeeDetails?.probationDurationMonths || 6);
      setEmpProbationStatus(cand.employeeDetails?.probationStatus || 'UNDER_PROBATION');
      setEmpHierarchy(cand.employeeDetails?.departmentHierarchy || 'Engineering > Web Apps');
      setEmpPayrollChecked(cand.employeeDetails?.payrollStatus === 'ACTIVE');
    }
  };

  // Search/Filter candidates
  const filteredCandidates = candidates.filter((item) => {
    const matchesSearch = item.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === 'ALL' || item.stage === stageFilter;
    const matchesRole = roleFilter === 'ALL' || item.employmentType === roleFilter;
    return matchesSearch && matchesStage && matchesRole;
  });

  // KPI Calculations
  const stats = {
    total: candidates.length,
    pendingVerification: candidates.filter(c => c.stage === 'VERIFICATION').length,
    pendingOffer: candidates.filter(c => c.stage === 'VERIFICATION' && c.verification?.overallStatus === 'VERIFIED').length,
    joined: candidates.filter(c => c.stage === 'JOINED' || c.stage === 'ONBOARDING_COMPLETED').length,
  };

  // Create candidate
  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCandName || !newCandEmail) return;

    const newId = `cand-${Date.now()}`;
    const newCand: OnboardingProfile = {
      id: newId,
      fullName: newCandName,
      email: newCandEmail,
      stage: 'SELECTED',
      employmentType: newCandType,
      appliedDate: new Date().toISOString().split('T')[0],
      forms: {
        fullName: newCandName, email: newCandEmail, phone: '', dob: '', gender: 'Male',
        emergencyName: '', emergencyRelation: '', emergencyPhone: '', currentAddress: '', permanentAddress: '',
        degree: '', collegeName: '', gradYear: '', cgpaPercentage: '', skills: '',
        previousCompany: '', previousDuration: '', previousDesignation: '',
        bankName: '', accountNumber: '', ifscCode: '', holderName: '',
        aadhaarNumber: '', panNumber: '', idProofName: '', resumeName: '', educationCertificateName: ''
      },
      verification: {
        aadhaarStatus: 'PENDING', panStatus: 'PENDING', resumeStatus: 'PENDING', educationStatus: 'PENDING', overallStatus: 'PENDING'
      },
      offer: {
        offeredRole: newCandType === 'INTERN' ? 'Technical Intern' : 'Associate Engineer',
        compensation: newCandType === 'INTERN' ? '₹30,000 / month' : '₹7,50,000 LPA',
        joiningDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0],
        employmentType: newCandType,
        offerStatus: 'DRAFT',
        templateType: newCandType === 'INTERN' ? 'INTERN_STIPEND' : 'STANDARD_OFFER'
      },
      checklist: {
        accountCreated: false, assignedEmail: '', welcomeKitSent: false, deviceAllocated: 'None', policyAcknowledged: false, assignedTrainingId: 'course-1'
      },
      timeline: [
        { id: `t-${Date.now()}`, stage: 'SELECTED', timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '), message: 'Shortlisted by hiring panel.', updatedBy: profile?.displayName || 'Admin' }
      ]
    };

    try {
      await setDoc(doc(db, 'onboardings', newId), newCand);
      setNewCandName('');
      setNewCandEmail('');
      setShowAddModal(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `onboardings/${newId}`);
    }
  };

  // Submit verify docs status (Verifications)
  const handleSaveVerification = async () => {
    if (!selectedCandidate) return;

    const isAllVerified = aadhaarVer === 'VERIFIED' && panVer === 'VERIFIED' && resumeVer === 'VERIFIED' && degreeVer === 'VERIFIED';
    const overallStat = isAllVerified ? 'VERIFIED' : (aadhaarVer === 'REJECTED' || panVer === 'REJECTED' || resumeVer === 'REJECTED' || degreeVer === 'REJECTED') ? 'REJECTED' : 'PENDING';

    const updatedVerification: VerificationDetails = {
      aadhaarStatus: aadhaarVer,
      panStatus: panVer,
      resumeStatus: resumeVer,
      educationStatus: degreeVer,
      overallStatus: overallStat,
      notes: verificationNotes,
      verifiedAt: new Date().toISOString(),
      verifiedBy: profile?.displayName || 'HR Auditor'
    };

    const nextStage: OnboardingStage = overallStat === 'VERIFIED' ? 'OFFER_RELEASED' : selectedCandidate.stage;
    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: nextStage,
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: `Documents verified: overall status is ${overallStat}. Notes: ${verificationNotes}`,
      updatedBy: profile?.displayName || 'HR Clerk'
    };

    try {
      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        verification: updatedVerification,
        stage: nextStage,
        timeline: [...selectedCandidate.timeline, newEvent]
      });
      setSelectedCandidate(prev => prev ? { ...prev, verification: updatedVerification, stage: nextStage, timeline: [...prev.timeline, newEvent] } : null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${selectedCandidate.id}`);
    }
  };

  // Generate / Release Offer
  const handleReleaseOffer = async () => {
    if (!selectedCandidate) return;

    const offerDetails: OfferDetails = {
      offeredRole,
      compensation,
      joiningDate,
      employmentType: selectedCandidate.employmentType,
      internshipDurationMonths: selectedCandidate.employmentType === 'INTERN' ? durationMonths : undefined,
      offerStatus: 'SENT',
      templateType: offerTemplate,
      emailedAt: new Date().toISOString().substring(0, 16).replace('T', ' ')
    };

    // Simulate dispatch email
    const emailLog = `[SMTP: Automated Offer Released] To: ${selectedCandidate.email} on ${new Date().toLocaleDateString()} - Subject: Welcome to Cyberbuds | Offer Letter & Guidelines`;
    setSmtpLogs(prev => [emailLog, ...prev]);

    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: 'OFFER_RELEASED',
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: `Generated and dispatched dynamic components for: ${offeredRole}`,
      updatedBy: profile?.displayName || 'Hiring Coordinator'
    };

    try {
      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        offer: offerDetails,
        stage: 'OFFER_RELEASED',
        timeline: [...selectedCandidate.timeline, newEvent]
      });
      setSelectedCandidate(prev => prev ? { ...prev, offer: offerDetails, stage: 'OFFER_RELEASED', timeline: [...prev.timeline, newEvent] } : null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${selectedCandidate.id}`);
    }
  };

  // Acceptance signature submit (Candidate perspective)
  const handleAcceptOffer = async () => {
    const currentOnb = candidates.find(c => c.email === profile?.email || c.checklist?.assignedEmail === profile?.email) || selectedCandidate;
    if (!currentOnb) return;

    if (!signatureText.trim()) return;

    const updatedOffer: OfferDetails = {
      ...(currentOnb.offer as OfferDetails),
      offerStatus: 'ACCEPTED',
      signatureData: signatureText,
      signedAt: new Date().toISOString().substring(0, 16).replace('T', ' ')
    };

    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: 'JOINED',
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: `Offer signed and accepted digitally. E-Signature: "${signatureText}"`,
      updatedBy: currentOnb.fullName
    };

    try {
      await updateDoc(doc(db, 'onboardings', currentOnb.id), {
        offer: updatedOffer,
        stage: 'JOINED',
        timeline: [...currentOnb.timeline, newEvent]
      });
      if (selectedCandidate?.id === currentOnb.id) {
        setSelectedCandidate(prev => prev ? { ...prev, offer: updatedOffer, stage: 'JOINED', timeline: [...prev.timeline, newEvent] } : null);
      }
      setSignatureText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${currentOnb.id}`);
    }
  };

  // IT Setup & Joining Checklist Sync
  const handleGenerateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    let rPass = 'Cyber@';
    for (let i = 0; i < 6; i++) {
      rPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setChecklistPassword(rPass);
  };

  const handleProvisionCredentials = async () => {
    if (!selectedCandidate) return;
    if (!checklistEmail) {
      setProvisionError("Please specify a Corporate Email Address first.");
      return;
    }
    const finalEmail = checklistEmail.includes('@') ? checklistEmail : `${checklistEmail}@${emailDomain}`;
    if (!checklistPassword || checklistPassword.length < 6) {
      setProvisionError("Please enter or generate a password of at least 6 characters.");
      return;
    }

    setIsProvisioning(true);
    setProvisionError(null);
    setProvisionSuccessMsg(null);

    try {
      // 1. Provision user in Firebase Authentication using secondary app client
      const newUid = await createNewUserInAuth(finalEmail, checklistPassword);

      // 2. Create profile document in users/{newUid} collection
      const userRef = doc(db, 'users', newUid);
      const isCandidateIntern = selectedCandidate.employmentType === 'INTERN';
      const newProfile = {
        uid: newUid,
        email: finalEmail,
        displayName: selectedCandidate.fullName,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUid}`,
        role: isCandidateIntern ? 'INTERN' : 'EMPLOYEE',
        department: isCandidateIntern ? 'Quality Assurance' : 'Engineering',
        joinDate: new Date().toISOString().split('T')[0],
        status: 'active'
      };
      await setDoc(userRef, newProfile);

      // 3. Update candidate document in onboardings/{selectedCandidate.id}
      const updatedChecklist: JoiningChecklist = {
        accountCreated: true,
        assignedEmail: finalEmail,
        assignedPassword: checklistPassword,
        welcomeKitSent: selectedCandidate.checklist?.welcomeKitSent || false,
        deviceAllocated: checklistDevice,
        policyAcknowledged: selectedCandidate.checklist?.policyAcknowledged || false,
        assignedTrainingId: assignedTraining
      };

      const hasCompletedEverything = updatedChecklist.accountCreated && updatedChecklist.welcomeKitSent && updatedChecklist.deviceAllocated !== 'None' && updatedChecklist.policyAcknowledged;
      const targetStage: OnboardingStage = hasCompletedEverything ? 'ONBOARDING_COMPLETED' : 'JOINED';

      const newEvent: OnboardingTimelineEvent = {
        id: `t-${Date.now()}`,
        stage: targetStage,
        timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
        message: `Workspace Credentials Generated. Corporate Account: ${finalEmail} | Password: ${checklistPassword}. linked UID: ${newUid}`,
        updatedBy: profile?.displayName || 'Workspace Admin'
      };

      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        checklist: updatedChecklist,
        userId: newUid,
        stage: targetStage,
        timeline: [...selectedCandidate.timeline, newEvent]
      });

      // Synchronize component state
      setSelectedCandidate(prev => prev ? {
        ...prev,
        checklist: updatedChecklist,
        userId: newUid,
        stage: targetStage,
        timeline: [...prev.timeline, newEvent]
      } : null);

      setProvisionSuccessMsg(`Credentials successfully provisioned! Active corporate keys distributed.`);
    } catch (err: any) {
      console.error("Provisioning failed: ", err);
      let msg = "Failed to provision workspace account. Check console or if account already exists in database.";
      if (err.code === 'auth/email-already-in-use') {
        msg = "Corporate Account generation failed: This email is already registered.";
      } else if (err.message) {
        msg = err.message;
      }
      setProvisionError(msg);
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleUpdateChecklist = async () => {
    if (!selectedCandidate) return;

    const checklist: JoiningChecklist = {
      accountCreated: selectedCandidate.checklist?.accountCreated || !!checklistEmail,
      assignedEmail: checklistEmail,
      assignedPassword: checklistPassword || selectedCandidate.checklist?.assignedPassword || '',
      welcomeKitSent: selectedCandidate.checklist?.welcomeKitSent || false,
      deviceAllocated: checklistDevice,
      policyAcknowledged: selectedCandidate.checklist?.policyAcknowledged || false,
      assignedTrainingId: assignedTraining
    };

    const hasCompletedEverything = checklist.accountCreated && checklist.welcomeKitSent && checklist.deviceAllocated !== 'None' && checklist.policyAcknowledged;
    const targetStage: OnboardingStage = hasCompletedEverything ? 'ONBOARDING_COMPLETED' : 'JOINED';

    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: targetStage,
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: `Checklist audit updated: email associated is ${checklistEmail || 'none'}. Tech provisioned: ${checklistDevice}. Assigned training course: ${assignedTraining}.`,
      updatedBy: profile?.displayName || 'Workspace Admin'
    };

    try {
      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        checklist,
        stage: targetStage,
        timeline: [...selectedCandidate.timeline, newEvent]
      });
      setSelectedCandidate(prev => prev ? { ...prev, checklist, stage: targetStage, timeline: [...prev.timeline, newEvent] } : null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${selectedCandidate.id}`);
    }
  };

  // Toggle Welcome Checklists item
  const handleToggleChecklistBoolean = async (field: 'welcomeKitSent' | 'policyAcknowledged') => {
    if (!selectedCandidate || !selectedCandidate.checklist) return;

    const updatedChecklist = {
      ...selectedCandidate.checklist,
      [field]: !selectedCandidate.checklist[field]
    };

    const hasCompletedEverything = updatedChecklist.accountCreated && updatedChecklist.welcomeKitSent && updatedChecklist.deviceAllocated !== 'None' && updatedChecklist.policyAcknowledged;
    const targetStage: OnboardingStage = hasCompletedEverything ? 'ONBOARDING_COMPLETED' : 'JOINED';

    try {
      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        checklist: updatedChecklist,
        stage: targetStage
      });
      setSelectedCandidate(prev => prev ? { ...prev, checklist: updatedChecklist, stage: targetStage } : null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${selectedCandidate.id}`);
    }
  };

  // Specialized Track Saved details (Mentor, Evaluation, probation, etc.)
  const handleSaveSpecializedDetails = async () => {
    if (!selectedCandidate) return;

    let updatePayload: any = {};

    if (selectedCandidate.employmentType === 'INTERN') {
      const completionHash = completionCertificateHash || `SHA256-IN-${Math.floor(Math.random() * 100000000).toString(16).toUpperCase()}`;
      const internDetails: InternDetails = {
        universityDetails: internUniversity,
        mentorName: internMentor,
        evaluationCompleted: true,
        evaluationScore: {
          technical: evalTech,
          communication: evalComm,
          completion: evalCompl,
          feedback: evalFeedback
        },
        completionCertificateIssued: true,
        completionCertificateHash: completionHash
      };
      setCompletionCertificateHash(completionHash);
      updatePayload = { internDetails };
    } else {
      const employeeDetails: EmployeeDetails = {
        probationDurationMonths: empProbation,
        probationStatus: empProbationStatus,
        departmentHierarchy: empHierarchy,
        payrollStatus: empPayrollChecked ? 'ACTIVE' : 'SETUP_PENDING'
      };
      updatePayload = { employeeDetails };
    }

    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: selectedCandidate.stage,
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: `Updated specialized track records & evaluation metadata.`,
      updatedBy: profile?.displayName || 'Panel Evaluator'
    };

    try {
      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        ...updatePayload,
        timeline: [...selectedCandidate.timeline, newEvent]
      });
      setSelectedCandidate(prev => prev ? { ...prev, ...updatePayload, timeline: [...prev.timeline, newEvent] } : null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${selectedCandidate.id}`);
    }
  };

  // Candidate: submit forms
  const handleSubmitSelfForms = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormSubmitting(true);

    const matchCandidate = candidates.find(c => c.email === profile?.email || c.checklist?.assignedEmail === profile?.email);
    if (!matchCandidate) return;

    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: 'VERIFICATION',
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: 'Onboarding registration files and personal forms updated.',
      updatedBy: profile?.displayName || 'Candidate'
    };

    try {
      await updateDoc(doc(db, 'onboardings', matchCandidate.id), {
        forms: myFormsData,
        stage: 'VERIFICATION',
        timeline: [...matchCandidate.timeline, newEvent]
      });
      setMyFormStep(1);
      setIsEditingSelfForms(false);
      setIsFormSubmitting(false);
    } catch (err) {
      setIsFormSubmitting(false);
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${matchCandidate.id}`);
    }
  };

  // Start edit flow for admin
  const handleStartAdminEditing = () => {
    if (!selectedCandidate) return;
    setAdminEditForm({
      fullName: selectedCandidate.fullName,
      email: selectedCandidate.email,
      stage: selectedCandidate.stage,
      employmentType: selectedCandidate.employmentType,
      forms: {
        fullName: selectedCandidate.forms?.fullName || selectedCandidate.fullName,
        email: selectedCandidate.forms?.email || selectedCandidate.email,
        phone: selectedCandidate.forms?.phone || '',
        dob: selectedCandidate.forms?.dob || '',
        gender: selectedCandidate.forms?.gender || 'Male',
        bloodGroup: selectedCandidate.forms?.bloodGroup || 'B+',
        emergencyName: selectedCandidate.forms?.emergencyName || '',
        emergencyRelation: selectedCandidate.forms?.emergencyRelation || '',
        emergencyPhone: selectedCandidate.forms?.emergencyPhone || '',
        currentAddress: selectedCandidate.forms?.currentAddress || '',
        permanentAddress: selectedCandidate.forms?.permanentAddress || '',
        degree: selectedCandidate.forms?.degree || '',
        collegeName: selectedCandidate.forms?.collegeName || '',
        gradYear: selectedCandidate.forms?.gradYear || '',
        cgpaPercentage: selectedCandidate.forms?.cgpaPercentage || '',
        skills: selectedCandidate.forms?.skills || '',
        previousCompany: selectedCandidate.forms?.previousCompany || '',
        previousDuration: selectedCandidate.forms?.previousDuration || '',
        previousDesignation: selectedCandidate.forms?.previousDesignation || '',
        bankName: selectedCandidate.forms?.bankName || '',
        accountNumber: selectedCandidate.forms?.accountNumber || '',
        ifscCode: selectedCandidate.forms?.ifscCode || '',
        holderName: selectedCandidate.forms?.holderName || '',
        aadhaarNumber: selectedCandidate.forms?.aadhaarNumber || '',
        panNumber: selectedCandidate.forms?.panNumber || '',
        idProofName: selectedCandidate.forms?.idProofName || '',
        resumeName: selectedCandidate.forms?.resumeName || '',
        educationCertificateName: selectedCandidate.forms?.educationCertificateName || ''
      }
    });
    setIsAdminEditing(true);
  };

  // Save admin custom edits
  const handleSaveAdminEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate) return;

    const newEvent: OnboardingTimelineEvent = {
      id: `t-${Date.now()}`,
      stage: adminEditForm.stage,
      timestamp: new Date().toISOString().substring(0, 16).replace('T', ' '),
      message: 'Onboarding candidate profile information updated by administrator/manager.',
      updatedBy: profile?.displayName || 'Admin'
    };

    const updatedCandidate: OnboardingProfile = {
      ...selectedCandidate,
      fullName: adminEditForm.fullName,
      email: adminEditForm.email,
      stage: adminEditForm.stage,
      employmentType: adminEditForm.employmentType,
      forms: adminEditForm.forms,
      timeline: [...selectedCandidate.timeline, newEvent]
    };

    try {
      await updateDoc(doc(db, 'onboardings', selectedCandidate.id), {
        fullName: adminEditForm.fullName,
        email: adminEditForm.email,
        stage: adminEditForm.stage,
        employmentType: adminEditForm.employmentType,
        forms: adminEditForm.forms,
        timeline: [...selectedCandidate.timeline, newEvent]
      });
      setSelectedCandidate(updatedCandidate);
      setIsAdminEditing(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `onboardings/${selectedCandidate.id}`);
    }
  };

  // Mock upload handlers
  const handleMockUpload = (field: 'idProofName' | 'resumeName' | 'educationCertificateName', filename: string) => {
    setMyFormsData(prev => ({
      ...prev,
      [field]: filename
    }));
  };

  // Delete candidate profile
  const handleDeleteCandidate = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'onboardings', id));
      setSelectedCandidate(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `onboardings/${id}`);
    }
  };

  // Print helper for window
  const triggerPrint = () => {
    window.print();
  };

  // Render Admin controls vs Candidate workspace
  const isAdminOrManager = profile?.role === 'ADMIN' || profile?.role === 'MANAGER';
  const myOnboardingProfile = candidates.find(c => c.email === profile?.email || c.checklist?.assignedEmail === profile?.email);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-100 flex items-center space-x-2">
            <Users className="h-7 w-7 text-blue-600 dark:text-blue-500" />
            <span>Onboarding Workspace</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAdminOrManager 
              ? 'Consolidated operational dashboard, document verifications system, and automated candidate tracking.' 
              : 'Secure, step-by-step digital integration workspace for newly selected Cyberbuds team members.'}
          </p>
        </div>
        {isAdminOrManager && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-2 rounded-xl bg-blue-600 px-4 py-2-5 text-sm font-bold text-white hover:bg-blue-700 hover:shadow-md transition active:scale-97 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Add Candidate</span>
          </button>
        )}
      </div>

      {isAdminOrManager ? (
        /* ==================== ADMIN / MANAGER VIEW ==================== */
        <div className="space-y-6">
          {/* Key Analytics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Total Pipeline</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{stats.total}</span>
                <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">Active</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Pending Verifications</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-505">{stats.pendingVerification}</span>
                <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">Waitlist</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Offers Outstanding</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{stats.pendingOffer}</span>
                <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">Released</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Completed joining</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-500">{stats.joined}</span>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">Onboarded</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Candidates List Sidebar */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
                <div className="relative">
                  <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="Search candidate..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-2xs font-semibold">
                  <div>
                    <span className="text-slate-400 block mb-0.5 uppercase">Stage</span>
                    <select
                      value={stageFilter}
                      onChange={(e) => setStageFilter(e.target.value as any)}
                      className="w-full rounded border border-slate-200 bg-white p-1 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 leading-none"
                    >
                      <option value="ALL">All Stages</option>
                      <option value="SELECTED">Selected</option>
                      <option value="VERIFICATION">Verification</option>
                      <option value="OFFER_RELEASED">Offer Released</option>
                      <option value="JOINED">Joined</option>
                      <option value="ONBOARDING_COMPLETED">Onboarding Completed</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5 uppercase">Role Type</span>
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value as any)}
                      className="w-full rounded border border-slate-200 bg-white p-1 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 leading-none"
                    >
                      <option value="ALL">All Roles</option>
                      <option value="FULL_TIME">Full-Time Employee</option>
                      <option value="INTERN">Intern</option>
                      <option value="CONTRACT">Contract</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
                {filteredCandidates.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-400">No candidates match criteria or database is empty.</p>
                  </div>
                ) : (
                  filteredCandidates.map((cand) => {
                    const isSelected = selectedCandidate?.id === cand.id;
                    return (
                      <button
                        key={cand.id}
                        onClick={() => handleSelectCandidate(cand)}
                        className={`w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition flex items-center justify-between ${
                          isSelected ? 'bg-blue-50/50 dark:bg-blue-950/20 border-l-4 border-blue-600' : ''
                        }`}
                      >
                        <div className="space-y-1 truncate pr-2">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">{cand.fullName}</p>
                          <p className="text-xs text-slate-400 truncate">{cand.email}</p>
                          <div className="flex items-center space-x-1.5 mt-1">
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full uppercase leading-none ${
                              cand.employmentType === 'INTERN' 
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' 
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                            }`}>
                              {cand.employmentType}
                            </span>
                            <span className="text-[10px] text-slate-400">{cand.appliedDate}</span>
                          </div>
                        </div>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded tracking-wide font-mono shrink-0 ${
                          cand.stage === 'ONBOARDING_COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' :
                          cand.stage === 'JOINED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400' :
                          cand.stage === 'OFFER_RELEASED' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400' :
                          cand.stage === 'VERIFICATION' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400' :
                          'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {cand.stage}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Candidate Workspace */}
            <div className="lg:col-span-8 space-y-6">
              {selectedCandidate ? (
                <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm overflow-hidden">
                  {/* Workspace Target Summary Header */}
                  <div className="bg-slate-50 dark:bg-slate-850 p-6 border-b border-slate-100 dark:border-slate-850 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg shadow-inner">
                        {selectedCandidate.fullName.substring(0, 1)}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-200 flex items-center space-x-2">
                          <span>{selectedCandidate.fullName}</span>
                          <span className={`text-2xs font-bold px-2 py-0.5 rounded-full ${
                            selectedCandidate.stage === 'ONBOARDING_COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                          }`}>
                            {selectedCandidate.stage}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{selectedCandidate.email} • Track ID: {selectedCandidate.id}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 shrink-0">
                      {!isAdminEditing ? (
                        <button
                          onClick={handleStartAdminEditing}
                          className="p-2 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Edit Candidate Information"
                        >
                          <Pencil className="h-4.5 w-4.5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => setIsAdminEditing(false)}
                          className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Cancel Editing"
                        >
                          <X className="h-4.5 w-4.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteCandidate(selectedCandidate.id)}
                        className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                        title="Delete Candidate Record"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>

                  {/* Operation Tab Links */}
                  <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 font-semibold overflow-x-auto text-xs bg-slate-50/50">
                    <button 
                      onClick={() => setActiveWorkspaceTab('info')}
                      className={`py-3 px-4 border-b-2 transition shrink-0 ${activeWorkspaceTab === 'info' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                    >
                      Hiring Specs & Form
                    </button>
                    <button 
                      onClick={() => setActiveWorkspaceTab('verify')}
                      className={`py-3 px-4 border-b-2 transition shrink-0 ${activeWorkspaceTab === 'verify' ? 'border-b-2 border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                    >
                      Credentials Audit
                    </button>
                    <button 
                      onClick={() => setActiveWorkspaceTab('offer')}
                      className={`py-3 px-4 border-b-2 transition shrink-0 ${activeWorkspaceTab === 'offer' ? 'border-b-2 border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                    >
                      Offer Dispatch Center
                    </button>
                    <button 
                      onClick={() => setActiveWorkspaceTab('checklist')}
                      className={`py-3 px-4 border-b-2 transition shrink-0 ${activeWorkspaceTab === 'checklist' ? 'border-b-2 border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                    >
                      Checklists & IT Setup
                    </button>
                    <button 
                      onClick={() => setActiveWorkspaceTab('specialized')}
                      className={`py-3 px-4 border-b-2 transition shrink-0 ${activeWorkspaceTab === 'specialized' ? 'border-b-2 border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                    >
                      {selectedCandidate.employmentType === 'INTERN' ? 'Intern Completion Letter' : 'Probation & Payroll Track'}
                    </button>
                  </div>

                  {/* Workspace Content Sheets */}
                  <div className="p-6">
                    {isAdminEditing ? (
                      <form onSubmit={handleSaveAdminEdits} className="space-y-6 text-xs leading-relaxed">
                        <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-105 p-4 rounded-xl mb-4 flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <PenTool className="h-5 w-5 text-blue-600" />
                            <div>
                              <p className="font-extrabold text-slate-800 dark:text-slate-200">Admin Editor Mode</p>
                              <p className="text-3xs text-slate-400">Modify candidate specifications and form data records directly.</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setIsAdminEditing(false)}
                              className="px-3 py-1.5 border hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-200 font-bold rounded-lg transition"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
                            >
                              Save Changes
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Core Specifications */}
                          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Base Candidate Specs</h4>
                            <div className="space-y-2">
                              <div className="space-y-1">
                                <label className="text-slate-450 font-semibold block">Full Name</label>
                                <input 
                                  required 
                                  type="text" 
                                  value={adminEditForm.fullName} 
                                  onChange={(e) => setAdminEditForm({...adminEditForm, fullName: e.target.value})} 
                                  className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-slate-450 font-semibold block">Official Contact Email (System ID)</label>
                                <input 
                                  required 
                                  type="email" 
                                  value={adminEditForm.email} 
                                  onChange={(e) => setAdminEditForm({...adminEditForm, email: e.target.value})} 
                                  className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-450 font-semibold block">Employment Track</label>
                                  <select 
                                    value={adminEditForm.employmentType} 
                                    onChange={(e) => setAdminEditForm({...adminEditForm, employmentType: e.target.value as EmploymentType})} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none"
                                  >
                                    <option value="INTERN">Intern Role</option>
                                    <option value="FULL_TIME">Full Time Employee</option>
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-450 font-semibold block">Onboarding Stage</label>
                                  <select 
                                    value={adminEditForm.stage} 
                                    onChange={(e) => setAdminEditForm({...adminEditForm, stage: e.target.value as OnboardingStage})} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none font-bold text-blue-600 dark:text-blue-400"
                                  >
                                    <option value="APPLICANT">APPLICANT</option>
                                    <option value="SELECTED">SELECTED</option>
                                    <option value="DOCUMENTATION_PENDING">DOCUMENTATION_PENDING</option>
                                    <option value="VERIFICATION">VERIFICATION</option>
                                    <option value="OFFER_RELEASED">OFFER_RELEASED</option>
                                    <option value="JOINED">JOINED</option>
                                    <option value="ONBOARDING_COMPLETED">ONBOARDING_COMPLETED</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Personal Details */}
                          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Personal Details Form</h4>
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Candidate Name (Form)</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.fullName} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, fullName: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Email (Form)</label>
                                  <input 
                                    type="email" 
                                    value={adminEditForm.forms.email} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, email: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Phone Mobile</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.phone} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, phone: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Date of Birth</label>
                                  <input 
                                    type="date" 
                                    value={adminEditForm.forms.dob} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, dob: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Gender</label>
                                  <select 
                                    value={adminEditForm.forms.gender} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, gender: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none"
                                  >
                                    <option>Male</option>
                                    <option>Female</option>
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Blood Group</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.bloodGroup} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, bloodGroup: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Academics & Skills */}
                          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Education & Skills Form</h4>
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Highest Degree</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.degree} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, degree: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">University Name</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.collegeName} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, collegeName: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Convocation Grad Year</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.gradYear} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, gradYear: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Score / CGPA</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.cgpaPercentage} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, cgpaPercentage: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-slate-500 block">Key Technical Skills (comma separated)</label>
                                <input 
                                  type="text" 
                                  value={adminEditForm.forms.skills} 
                                  onChange={(e) => setAdminEditForm({
                                    ...adminEditForm, 
                                    forms: { ...adminEditForm.forms, skills: e.target.value }
                                  })} 
                                  className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                />
                              </div>
                            </div>
                          </div>

                          {/* Bank & Address */}
                          <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Bank Details & Residence Form</h4>
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Bank Account Holder</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.holderName} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, holderName: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Bank Name</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.bankName} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, bankName: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Account Number</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.accountNumber} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, accountNumber: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">IFSC Code</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.ifscCode} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, ifscCode: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">Aadhaar Card No</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.aadhaarNumber} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, aadhaarNumber: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-slate-500 block">PAN ID No</label>
                                  <input 
                                    type="text" 
                                    value={adminEditForm.forms.panNumber} 
                                    onChange={(e) => setAdminEditForm({
                                      ...adminEditForm, 
                                      forms: { ...adminEditForm.forms, panNumber: e.target.value }
                                    })} 
                                    className="w-full rounded border p-2 bg-white dark:bg-slate-950 dark:border-slate-800 outline-none" 
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4 border-t border-slate-150">
                          <button
                            type="button"
                            onClick={() => setIsAdminEditing(false)}
                            className="px-4 py-2 border dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200 font-bold rounded-lg transition"
                          >
                            Cancel Edit
                          </button>
                          <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
                          >
                            Save All Changes
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        {activeWorkspaceTab === 'info' && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                          <div className="space-y-4">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Personal Details</h4>
                            <ul className="space-y-2">
                              <li><span className="text-slate-400">FullName:</span> <strong className="text-slate-700 dark:text-slate-200 font-medium">{selectedCandidate.forms?.fullName || selectedCandidate.fullName}</strong></li>
                              <li><span className="text-slate-400">Official Email:</span> <strong className="text-slate-700 dark:text-slate-200 font-medium">{selectedCandidate.forms?.email || selectedCandidate.email}</strong></li>
                              <li><span className="text-slate-400">Phone Mobile:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.phone || 'Not Provided'}</span></li>
                              <li><span className="text-slate-400">Date of Birth:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.dob || 'Not Provided'}</span></li>
                              <li><span className="text-slate-400">Gender/Blood Group:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.gender || 'N/A'} ({selectedCandidate.forms?.bloodGroup || 'N/A'})</span></li>
                            </ul>
                            
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest mt-4">Emergency Contact</h4>
                            <ul className="space-y-1">
                              <li><span className="text-slate-400">Contact Person:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.emergencyName || 'None'} ({selectedCandidate.forms?.emergencyRelation || ''})</span></li>
                              <li><span className="text-slate-400">Emergency Phone:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.emergencyPhone || 'N/A'}</span></li>
                            </ul>
                          </div>

                          <div className="space-y-4">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">Academics & Tech Stack</h4>
                            <ul className="space-y-2">
                              <li><span className="text-slate-400">Highest Course:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.degree || 'Not Provided'}</span></li>
                              <li><span className="text-slate-400 font-mono">University:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.collegeName || 'Not Provided'}</span></li>
                              <li><span className="text-slate-400">Graduation:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.gradYear || 'N/A'} ({selectedCandidate.forms?.cgpaPercentage || 'N/A'})</span></li>
                              <li>
                                <span className="text-slate-400 block mb-1">Key Tech Skills:</span>
                                <div className="flex flex-wrap gap-1">
                                  {selectedCandidate.forms?.skills ? selectedCandidate.forms.skills.split(',').map((s) => (
                                    <span key={s} className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-350 px-2 py-0.5 rounded text-[10px] font-medium transition cursor-default">
                                      {s.trim()}
                                    </span>
                                  )) : 'No Skills Declared'}
                                </div>
                              </li>
                            </ul>

                            <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest mt-4">Previous Experience</h4>
                            <ul className="space-y-1">
                              <li><span className="text-slate-400">Company:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.previousCompany || 'N/A'}</span></li>
                              <li><span className="text-slate-400">Duration:</span> <span className="text-slate-700 dark:text-slate-200">{selectedCandidate.forms?.previousDuration || '0'} ({selectedCandidate.forms?.previousDesignation || 'N/A'})</span></li>
                            </ul>
                          </div>
                        </div>

                        {/* Audit Trail activity timeline */}
                        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-3">
                          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                            <Activity className="h-4 w-4" />
                            <span>Onboarding Audit Timeline Ledger</span>
                          </h4>
                          <div className="space-y-3 relative pl-4 border-l border-slate-205 dark:border-slate-800 font-sans">
                            {selectedCandidate.timeline.map((ev, i) => (
                              <div key={ev.id || i} className="relative">
                                <span className="absolute -left-5.5 top-1.5 h-2 w-2 rounded-full bg-blue-500 border-2 border-white dark:border-slate-900" />
                                <div className="flex items-center space-x-2">
                                  <span className="text-[10px] font-bold text-slate-400 font-mono">{ev.timestamp}</span>
                                  <span className="text-[9px] font-black uppercase text-blue-600 dark:text-blue-400">{ev.stage}</span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{ev.message} <span className="text-slate-400">• {ev.updatedBy}</span></p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeWorkspaceTab === 'verify' && (
                      <div className="space-y-6">
                        <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-105/20 text-xs dark:bg-blue-950/20 text-slate-700 dark:text-slate-300 flex items-center space-x-2">
                          <ShieldCheck className="h-4.5 w-4.5 text-blue-600" />
                          <span>Ensure proper KYC, resume screening, and academic verification before offer letter dispatch.</span>
                        </div>

                        <div className="space-y-4">
                          {/* Aadhaar Row */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800">
                            <div>
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Aadhaar Verification Review</p>
                              <p className="text-2xs text-slate-400">Submitted Number: {selectedCandidate.forms?.aadhaarNumber || 'Incomplete'}</p>
                              <p className="text-2xs text-blue-600 font-semibold">{selectedCandidate.forms?.idProofName || 'No scan attached'}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => setAadhaarVer('VERIFIED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${aadhaarVer === 'VERIFIED' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => setAadhaarVer('REJECTED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${aadhaarVer === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Reject
                              </button>
                            </div>
                          </div>

                          {/* PAN Row */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800">
                            <div>
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Income Tax PAN Verification</p>
                              <p className="text-2xs text-slate-400">Tax ID Number: {selectedCandidate.forms?.panNumber || 'Incomplete'}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => setPanVer('VERIFIED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${panVer === 'VERIFIED' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => setPanVer('REJECTED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${panVer === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Reject
                              </button>
                            </div>
                          </div>

                          {/* Resume Verification Row */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800">
                            <div>
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Skills & Resume Profile Audit</p>
                              <p className="text-2xs text-blue-600 font-semibold">{selectedCandidate.forms?.resumeName || 'No resume file submitted'}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => setResumeVer('VERIFIED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${resumeVer === 'VERIFIED' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => setResumeVer('REJECTED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${resumeVer === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Reject
                              </button>
                            </div>
                          </div>

                          {/* Educational Degree Verification Row */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800">
                            <div>
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Degree & Transcript Validity Check</p>
                              <p className="text-2xs text-blue-600 font-semibold">{selectedCandidate.forms?.educationCertificateName || 'No transcripts provided'}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => setDegreeVer('VERIFIED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${degreeVer === 'VERIFIED' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => setDegreeVer('REJECTED')}
                                className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition ${degreeVer === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                              >
                                Reject
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-extrabold text-slate-400 uppercase">Verification Notes</label>
                            <textarea 
                              placeholder="Add document review comments / internal HR notes..."
                              value={verificationNotes}
                              onChange={(e) => setVerificationNotes(e.target.value)}
                              rows={3}
                              className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-blue-500 outline-none transition dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                            />
                          </div>

                          <button
                            onClick={handleSaveVerification}
                            className="w-full text-center py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition active:scale-98 cursor-pointer"
                          >
                            Update Verification Audit Decision
                          </button>
                        </div>
                      </div>
                    )}

                    {activeWorkspaceTab === 'offer' && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase">Offer Specifications Configurations</h4>
                            
                            <div className="space-y-1.5">
                              <label className="text-2xs font-extrabold text-slate-400">Offered Role Title</label>
                              <input 
                                type="text"
                                value={offeredRole}
                                onChange={(e) => setOfferedRole(e.target.value)}
                                className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">CTC Compensation</label>
                                <input 
                                  type="text"
                                  value={compensation}
                                  onChange={(e) => setCompensation(e.target.value)}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">Joining Date</label>
                                <input 
                                  type="date"
                                  value={joiningDate}
                                  onChange={(e) => setJoiningDate(e.target.value)}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">Template style</label>
                                <select
                                  value={offerTemplate}
                                  onChange={(e) => setOfferTemplate(e.target.value as any)}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                >
                                  <option value="INTERN_STIPEND">Intern Stipend Agreement</option>
                                  <option value="STANDARD_OFFER">Standard FTE Terms</option>
                                  <option value="EXECUTIVE_CONTRACT">Executive Consultancy Agreement</option>
                                </select>
                              </div>
                              {selectedCandidate.employmentType === 'INTERN' && (
                                <div className="space-y-1.5">
                                  <label className="text-2xs font-extrabold text-slate-400">Internship Duration</label>
                                  <select
                                    value={durationMonths}
                                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950"
                                  >
                                    <option value={3}>3 Months</option>
                                    <option value={6}>6 Months</option>
                                    <option value={9}>9 Months</option>
                                  </select>
                                </div>
                              )}
                            </div>

                            <button
                              onClick={handleReleaseOffer}
                              className="w-full inline-flex items-center justify-center space-x-2 bg-blue-600 text-white font-bold text-xs py-2.5 rounded-xl hover:bg-blue-700 transition active:scale-97 cursor-pointer"
                            >
                              <Send className="h-4 w-4" />
                              <span>Release Onboarding Offer Packet</span>
                            </button>

                            {smtpLogs.length > 0 && (
                              <div className="p-3 bg-slate-950 text-emerald-450 rounded-lg font-mono text-3xs border border-slate-800 max-h-36 overflow-y-auto leading-relaxed">
                                <p className="text-2xs text-slate-500 font-bold mb-1">{"// Outbound Dispatch Communications Logs"}</p>
                                {smtpLogs.map((l, idx) => <p key={idx} className="truncate">{l}</p>)}
                              </div>
                            )}
                          </div>

                          {/* Print Letter Mock canvas mockup */}
                          <div className="border border-slate-200 p-5 rounded-xl space-y-4 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 shrink-0 font-serif leading-relaxed text-slate-850 dark:text-slate-200">
                            <div className="flex items-center justify-between border-b pb-2">
                              <div>
                                <h1 className="text-xs font-black tracking-normal uppercase text-slate-800 dark:text-slate-100 font-sans">TALENTHUB TECH</h1>
                                <p className="text-[9px] text-slate-500 font-sans">M G Road, Bangalore, KA, India</p>
                              </div>
                              <button 
                                onClick={triggerPrint}
                                className="p-1-5 bg-white rounded border border-slate-200 text-slate-600 hover:text-blue-600 dark:bg-slate-900 dark:border-slate-800 font-sans text-2xs inline-flex items-center space-x-1.5 cursor-pointer"
                              >
                                <Printer className="h-3.5 w-3.5" />
                                <span>Export / PDF</span>
                              </button>
                            </div>

                            <div className="text-[10px] space-y-2">
                              <p className="font-semibold font-sans text-2xs">OFFER OF ENGAGEMENT</p>
                              <p className="text-2xs">Date: {new Date().toLocaleDateString()}</p>
                              <p>Dear <strong className="font-bold">{selectedCandidate.fullName}</strong>,</p>
                              <p>We are delighted to offer you the position of <strong className="font-bold">{offeredRole}</strong> on our active track. Below are the finalized details of your engagement parameters:</p>
                              
                              <table className="w-full text-left font-sans text-[9px] border-collapse">
                                <tbody>
                                  <tr className="border-b"><td className="py-1">Engagement Type</td><td>{selectedCandidate.employmentType}</td></tr>
                                  <tr className="border-b"><td className="py-1">Base Remuneration</td><td>{compensation}</td></tr>
                                  <tr className="border-b"><td className="py-1">Commencement Date</td><td>{joiningDate}</td></tr>
                                  {selectedCandidate.employmentType === 'INTERN' && (
                                    <tr className="border-b"><td className="py-1">Duration Contract</td><td>{durationMonths} Months</td></tr>
                                  )}
                                </tbody>
                              </table>

                              <p>This engagement is subject to successful authentication of references, Aadhaar details, and higher academic certifications checked by our KYC team.</p>
                              <p className="text-slate-500 pt-3">Sincerely,<br />Hiring Operations & HR Executive Team</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeWorkspaceTab === 'checklist' && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <h4 className="font-extrabold text-xs text-slate-400 uppercase">IT Credentials & Allocation</h4>
                            
                            <div className="space-y-1.5">
                              <label className="text-2xs font-extrabold text-slate-400">Assign Corporate Email Address</label>
                              <div className="flex">
                                <input 
                                  type="text"
                                  placeholder="e.g. arjun.m"
                                  value={checklistEmail.replace(new RegExp(`@${emailDomain}$`, 'i'), '').replace(/@cyberbuds\.in$/i, '')}
                                  onChange={(e) => {
                                    const username = e.target.value.toLowerCase().replace(/@.*/, '');
                                    setChecklistEmail(username ? `${username}@${emailDomain}` : '');
                                  }}
                                  className="flex-1 rounded-l-lg border border-r-0 border-slate-205 p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                />
                                <span className="p-2 bg-slate-100 border border-slate-205 rounded-r-lg text-xs text-slate-500 font-bold dark:bg-slate-800 dark:border-slate-800">
                                  @{emailDomain}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-2xs font-extrabold text-slate-400">Corporate Password Setup</label>
                              <div className="flex space-x-2">
                                <input 
                                  type="text"
                                  placeholder="Set or generate password"
                                  value={checklistPassword}
                                  onChange={(e) => setChecklistPassword(e.target.value)}
                                  className="flex-1 rounded-lg border border-slate-205 p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={handleGenerateRandomPassword}
                                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-205 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-350 dark:hover:bg-slate-700 rounded-lg text-xs font-bold transition cursor-pointer shrink-0"
                                >
                                  Generate
                                </button>
                              </div>
                            </div>

                            <div className="pt-2 space-y-2">
                              {selectedCandidate.checklist?.accountCreated ? (
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50/20 p-3 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-350">
                                  <p className="text-xs font-bold flex items-center space-x-1.5">
                                    <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-405" />
                                    <span>Employee Provisioned in Firebase</span>
                                  </p>
                                  <p className="text-2xs font-mono mt-1.5 space-y-1 select-all bg-white/40 dark:bg-slate-950/40 p-2 rounded-lg">
                                    <strong>Email:</strong> {selectedCandidate.checklist?.assignedEmail} <br />
                                    <strong>Password:</strong> {selectedCandidate.checklist?.assignedPassword || '••••••••'}
                                  </p>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isProvisioning}
                                  onClick={handleProvisionCredentials}
                                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-55 text-white font-extrabold text-xs rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shadow-sm"
                                >
                                  {isProvisioning ? (
                                    <span>Provisioning Account...</span>
                                  ) : (
                                    <>
                                      <Sparkles className="h-3.5 w-3.5" />
                                      <span>Generate & Provision Credentials</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>

                            {provisionError && (
                              <p className="text-2xs text-red-600 font-bold dark:text-red-400 bg-red-50/50 dark:bg-red-950/10 p-2.5 rounded-lg border border-red-150 dark:border-red-900/30 font-sans">
                                ⚠️ {provisionError}
                              </p>
                            )}
                            {provisionSuccessMsg && (
                              <p className="text-2xs text-emerald-600 font-bold dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/10 p-2.5 rounded-lg border border-emerald-150 dark:border-emerald-900/30 font-sans">
                                ✓ {provisionSuccessMsg}
                              </p>
                            )}

                            <div className="space-y-1.5">
                              <label className="text-2xs font-extrabold text-slate-400">Hardware Asset Allocation</label>
                              <select
                                value={checklistDevice}
                                onChange={(e) => setChecklistDevice(e.target.value)}
                                className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                              >
                                <option value="None">No hardware required</option>
                                <option value="Apple MacBook Pro 14&quot;">Apple MacBook Pro 14&quot;</option>
                                <option value="Lenovo ThinkPad E14">Lenovo ThinkPad E14</option>
                                <option value="Dell UltraSharp 27&quot; Monitor">Dell UltraSharp 27&quot; Monitor</option>
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-2xs font-extrabold text-slate-400">Assign Course Training Sync</label>
                              <select
                                value={assignedTraining}
                                onChange={(e) => setAssignedTraining(e.target.value)}
                                className="w-full rounded-lg border border-slate-205 p-2 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                              >
                                <option value="course-1">React & Next.js Core Engineering Workflow</option>
                                <option value="course-2">Workspace InfoSec Compliance Policies</option>
                                <option value="course-3">Advanced DevOps Infrastructure Pipelines</option>
                              </select>
                            </div>

                            <button
                              onClick={handleUpdateChecklist}
                              className="w-full py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition cursor-pointer"
                            >
                              Sync IT Allocations
                            </button>
                          </div>

                          <div className="space-y-4 bg-slate-50 p-5 rounded-xl border border-slate-200 dark:bg-slate-950/20 dark:border-slate-800">
                            <h4 className="font-extrabold text-xs text-slate-450 uppercase flex items-center space-x-1">
                              <Laptop className="h-4 w-4" />
                              <span>Joining Checklist Workflow Tasks</span>
                            </h4>
                            
                            <div className="space-y-3">
                              <div className="flex items-center space-x-2">
                                <span className={`h-5 w-5 rounded flex items-center justify-center border text-xs font-bold shrink-0 ${
                                  selectedCandidate.checklist?.accountCreated ? 'bg-emerald-600 text-white border-transparent' : 'border-slate-300'
                                }`}>
                                  {selectedCandidate.checklist?.accountCreated && <Check className="h-3.5 w-3.5" />}
                                </span>
                                <span className="text-xs text-slate-700 dark:text-slate-300">Corporate Account Provisioned</span>
                              </div>

                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleToggleChecklistBoolean('welcomeKitSent')}
                                  className={`h-5 w-5 rounded flex items-center justify-center border text-xs font-bold shrink-0 cursor-pointer ${
                                    selectedCandidate.checklist?.welcomeKitSent ? 'bg-emerald-600 text-white border-transparent' : 'border-slate-300'
                                  }`}
                                >
                                  {selectedCandidate.checklist?.welcomeKitSent && <Check className="h-3.5 w-3.5" />}
                                </button>
                                <span className="text-xs text-slate-700 dark:text-slate-300">Welcome Kit & Swag Dispatched</span>
                              </div>

                              <div className="flex items-center space-x-2">
                                <span className={`h-5 w-5 rounded flex items-center justify-center border text-xs font-bold shrink-0 ${
                                  selectedCandidate.checklist?.deviceAllocated !== 'None' ? 'bg-emerald-600 text-white border-transparent' : 'border-slate-300'
                                }`}>
                                  {selectedCandidate.checklist?.deviceAllocated !== 'None' && <Check className="h-3.5 w-3.5" />}
                                </span>
                                <span className="text-xs text-slate-700 dark:text-slate-300">Hardware Asset Dispatched</span>
                              </div>

                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleToggleChecklistBoolean('policyAcknowledged')}
                                  className={`h-5 w-5 rounded flex items-center justify-center border text-xs font-bold shrink-0 cursor-pointer ${
                                    selectedCandidate.checklist?.policyAcknowledged ? 'bg-emerald-600 text-white border-transparent' : 'border-slate-300'
                                  }`}
                                >
                                  {selectedCandidate.checklist?.policyAcknowledged && <Check className="h-3.5 w-3.5" />}
                                </button>
                                <span className="text-xs text-slate-700 dark:text-slate-300">Signed Infosec Policy Acknowledged</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeWorkspaceTab === 'specialized' && (
                      <div className="space-y-6">
                        {selectedCandidate.employmentType === 'INTERN' ? (
                          /* INTERN WORKSPACE */
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <h4 className="font-extrabold text-xs text-slate-400 uppercase">Internship Program Evaluation</h4>
                              
                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">College University</label>
                                <input 
                                  type="text"
                                  value={internUniversity}
                                  onChange={(e) => setInternUniversity(e.target.value)}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">Mentor Assigned</label>
                                <input 
                                  type="text"
                                  value={internMentor}
                                  onChange={(e) => setInternMentor(e.target.value)}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                />
                              </div>

                              <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-1.5">
                                  <label className="text-3xs font-extrabold text-slate-400">Technical (1-10)</label>
                                  <input 
                                    type="number"
                                    min={1} max={10}
                                    value={evalTech}
                                    onChange={(e) => setEvalTech(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-3xs font-extrabold text-slate-400">Comm (1-10)</label>
                                  <input 
                                    type="number"
                                    min={1} max={10}
                                    value={evalComm}
                                    onChange={(e) => setEvalComm(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-3xs font-extrabold text-slate-400">Completion (1-10)</label>
                                  <input 
                                    type="number"
                                    min={1} max={10}
                                    value={evalCompl}
                                    onChange={(e) => setEvalCompl(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                  />
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">Hiring Manager Feedback</label>
                                <textarea
                                  value={evalFeedback}
                                  onChange={(e) => setEvalFeedback(e.target.value)}
                                  rows={2}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                />
                              </div>

                              <button
                                onClick={handleSaveSpecializedDetails}
                                className="w-full py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition"
                              >
                                Save Evaluation & Issue Certificate
                              </button>
                            </div>

                            {/* printable Completion Certificate */}
                            <div className="border border-slate-200 p-6 rounded-xl space-y-4 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 font-serif leading-relaxed text-center shrink-0">
                              <div className="border-4 border-slate-300 dark:border-slate-800 p-4 space-y-3">
                                <h1 className="text-base font-black tracking-widest uppercase text-slate-800 dark:text-slate-100 font-sans">CERTIFICATE OF COMPLETION</h1>
                                <p className="text-[8px] text-slate-500 font-sans tracking-widest">{"// PROGRAM OUTSTANDING ACHIEVEMENT AWARD"}</p>
                                
                                <p className="text-[10px] pt-2">This is to certify that</p>
                                <p className="text-xs font-bold underline font-sans">{selectedCandidate.fullName}</p>
                                <p className="text-[9px] px-4">has successfully finished their professional technical training and engagement as an active intern with outstanding reviews under mentor <span className="font-semibold">{internMentor}</span>.</p>
                                
                                <div className="flex justify-between items-center text-[8px] pt-4 font-sans px-4">
                                  <div>
                                    <p className="border-t pt-1 font-bold">HIRING EXECUTIVE</p>
                                    <p className="text-slate-400">Cyberbuds Private Limited</p>
                                  </div>
                                  <div>
                                    <p className="border-t pt-1 font-bold">PROGRAM DIRECTOR</p>
                                    <p className="text-slate-400">COEP Partner Syndicate</p>
                                  </div>
                                </div>

                                {completionCertificateHash && (
                                  <div className="pt-2">
                                    <span className="bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-[8px] font-mono text-slate-500 block truncate">
                                      HASH ID: {completionCertificateHash}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* EMPLOYEE WORKSPACE */
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <h4 className="font-extrabold text-xs text-slate-400 uppercase">Probation & HR Ledger Alignment</h4>
                              
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                  <label className="text-2xs font-extrabold text-slate-400">Probation Duration</label>
                                  <select
                                    value={empProbation}
                                    onChange={(e) => setEmpProbation(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                  >
                                    <option value={3}>3 Months</option>
                                    <option value={6}>6 Months</option>
                                    <option value={0}>No Probation</option>
                                  </select>
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-2xs font-extrabold text-slate-400">Probation Status</label>
                                  <select
                                    value={empProbationStatus}
                                    onChange={(e) => setEmpProbationStatus(e.target.value as any)}
                                    className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                  >
                                    <option value="UNDER_PROBATION">Under Active Probation</option>
                                    <option value="PROBATION_PASSED">Probation Cleared successfully</option>
                                    <option value="PROBATION_EXTENDED">Probation Extended for review</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-2xs font-extrabold text-slate-400">Department Hierarchy Level</label>
                                <input 
                                  type="text"
                                  value={empHierarchy}
                                  onChange={(e) => setEmpHierarchy(e.target.value)}
                                  className="w-full rounded-lg border border-slate-205 p-2 text-xs"
                                />
                              </div>

                              <div className="flex items-center space-x-2 p-3 bg-slate-50 rounded-lg dark:bg-slate-950/20 border border-slate-100">
                                <input 
                                  type="checkbox"
                                  id="empPayroll"
                                  checked={empPayrollChecked}
                                  onChange={(e) => setEmpPayrollChecked(e.target.checked)}
                                  className="h-4 w-4"
                                />
                                <label htmlFor="empPayroll" className="text-xs text-slate-700 dark:text-slate-300">
                                  Link Bank Account details to Active Payroll CMS
                                </label>
                              </div>

                              <button
                                onClick={handleSaveSpecializedDetails}
                                className="w-full py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition"
                              >
                                Synchronize Specialized Profiles
                              </button>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 dark:bg-slate-950/25 dark:border-slate-800 space-y-4">
                              <h4 className="font-extrabold text-xs text-slate-400 uppercase">Employment Status Indicators</h4>
                              
                              <ul className="space-y-3 text-xs leading-relaxed text-slate-650">
                                <li className="flex items-center space-x-2">
                                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                                  <span>Employment Category: <strong className="font-semibold text-slate-800 dark:text-slate-200">Permanent FTE Contract</strong></span>
                                </li>
                                <li className="flex items-center space-x-2">
                                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                                  <span>Current Probation Timeline: <strong className="font-semibold text-slate-800 dark:text-slate-200">{empProbation} Months</strong></span>
                                </li>
                                <li className="flex items-center space-x-2">
                                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                                  <span>Hierarchy Segment: <span className="font-mono text-slate-500">{empHierarchy}</span></span>
                                </li>
                                <li className="flex items-center space-x-2">
                                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                                  <span>Corporate PF Enrollment: <strong className="text-emerald-600 font-bold">Linked</strong></span>
                                </li>
                                <li className="flex items-center space-x-2">
                                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                                  <span>HDFC CMS Transfer Alignment: <strong className={empPayrollChecked ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>{empPayrollChecked ? 'SUCCESS' : 'PENDING'}</strong></span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-96 flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-xl bg-white dark:border-slate-800 dark:bg-slate-900 p-8 text-center text-slate-400 space-y-2 shadow-inner">
                  <Laptop className="h-10 w-10 text-slate-300" />
                  <p className="text-sm font-bold text-slate-500">No Candidate Selected</p>
                  <p className="text-xs max-w-sm">Pick an outstanding applicant from the pipeline directory sidebar to verify, offer, assign checklists or issue evaluations.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== CANDIDATE (EMPLOYEE/INTERN) VIEW ==================== */
        <div className="space-y-6">
          {myOnboardingProfile ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Left stage checklist status tracker progress */}
              <div className="lg:col-span-1 rounded-xl border border-slate-205 bg-white p-5 space-y-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 leading-relaxed">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mb-1">Your Integration Progress</h3>
                  <p className="text-2xs text-slate-400">Status tracks automatic stage promotion as actions are completed.</p>
                </div>

                <div className="space-y-4 font-sans text-xs">
                  {/* Step 1 */}
                  <div className="flex items-start space-x-3">
                    <div className="mt-0.5 shrink-0">
                      {['VERIFICATION', 'OFFER_RELEASED', 'JOINED', 'ONBOARDING_COMPLETED'].includes(myOnboardingProfile.stage) ? (
                        <div className="h-6.5 w-6.5 rounded-full bg-emerald-650 text-white flex items-center justify-center font-black"><Check className="h-4 w-4" /></div>
                      ) : (
                        <div className="h-6.5 w-6.5 rounded-full bg-blue-600 text-white flex items-center justify-center font-black">1</div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-200">1. Fill Registration Forms</p>
                      <p className="text-3xs text-slate-400">Provide bank, address, academics and ID scans.</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-start space-x-3">
                    <div className="mt-0.5 shrink-0">
                      {['OFFER_RELEASED', 'JOINED', 'ONBOARDING_COMPLETED'].includes(myOnboardingProfile.stage) ? (
                        <div className="h-6.5 w-6.5 rounded-full bg-emerald-650 text-white flex items-center justify-center font-black"><Check className="h-4 w-4" /></div>
                      ) : (
                        <div className="h-6.5 w-6.5 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center font-bold">2</div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-200">2. Credentials Verification</p>
                      <p className="text-3xs text-slate-400">Under absolute review by compliance auditors.</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex items-start space-x-3">
                    <div className="mt-0.5 shrink-0">
                      {['JOINED', 'ONBOARDING_COMPLETED'].includes(myOnboardingProfile.stage) ? (
                        <div className="h-6.5 w-6.5 rounded-full bg-emerald-650 text-white flex items-center justify-center font-black"><Check className="h-4 w-4" /></div>
                      ) : (
                        <div className="h-6.5 w-6.5 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center font-bold">3</div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-200">3. Offer Acceptance</p>
                      <p className="text-3xs text-slate-400">Review dynamic offer parameters and e-sign.</p>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="flex items-start space-x-3">
                    <div className="mt-0.5 shrink-0">
                      {myOnboardingProfile.stage === 'ONBOARDING_COMPLETED' ? (
                        <div className="h-6.5 w-6.5 rounded-full bg-emerald-650 text-white flex items-center justify-center font-black"><Check className="h-4 w-4" /></div>
                      ) : (
                        <div className="h-6.5 w-6.5 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center font-bold">4</div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-200">4. Joining Checklist & IT</p>
                      <p className="text-3xs text-slate-400">Allocation of hardware and training course assignment.</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-2xs font-extrabold text-slate-450 uppercase mb-2">History Ledger</h4>
                  <div className="space-y-2 text-[11px] leading-snug">
                    {myOnboardingProfile.timeline.map((item, idx) => (
                      <div key={idx} className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg">
                        <span className="text-[9px] text-slate-400">{item.timestamp}</span>
                        <p className="text-slate-755 mt-0.5">{item.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Central pane form sheets / digital offer sign board */}
              <div className="lg:col-span-2 space-y-6">
                {myOnboardingProfile.stage === 'SELECTED' || myOnboardingProfile.stage === 'DOCUMENTATION_PENDING' || isEditingSelfForms ? (
                  /* Form Submission UI */
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-6">
                      <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-200">Corporate Onboarding Registration</h3>
                      <p className="text-xs text-slate-450">Please complete all 4-steps to submit your profile for auditing.</p>
                    </div>

                    <div className="flex space-x-2 border-b mb-6 text-xs">
                      <button onClick={() => setMyFormStep(1)} className={`pb-2 px-3 ${myFormStep === 1 ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'text-slate-450'}`}>1. Personal Details</button>
                      <button onClick={() => setMyFormStep(2)} className={`pb-2 px-3 ${myFormStep === 2 ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'text-slate-450'}`}>2. Residence & Bank</button>
                      <button onClick={() => setMyFormStep(3)} className={`pb-2 px-3 ${myFormStep === 3 ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'text-slate-450'}`}>3. Education & Work</button>
                      <button onClick={() => setMyFormStep(4)} className={`pb-2 px-3 ${myFormStep === 4 ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'text-slate-450'}`}>4. Document Uploads</button>
                    </div>

                    <form onSubmit={handleSubmitSelfForms} className="space-y-6 text-xs select-none">
                      {myFormStep === 1 && (
                        <div className="space-y-5">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Candidate Name</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.fullName} 
                                onChange={(e) => setMyFormsData({...myFormsData, fullName: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Email Address</label>
                              <input 
                                required 
                                type="email" 
                                value={myFormsData.email} 
                                onChange={(e) => setMyFormsData({...myFormsData, email: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Mobile Number</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.phone} 
                                onChange={(e) => setMyFormsData({...myFormsData, phone: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                                placeholder="+91 99999 88888" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Date of Birth</label>
                              <input 
                                required 
                                type="date" 
                                value={myFormsData.dob} 
                                onChange={(e) => setMyFormsData({...myFormsData, dob: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Gender</label>
                              <select 
                                value={myFormsData.gender} 
                                onChange={(e) => setMyFormsData({...myFormsData, gender: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]"
                              >
                                <option>Male</option>
                                <option>Female</option>
                              </select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Emergency Contact Number</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.emergencyPhone} 
                                onChange={(e) => setMyFormsData({...myFormsData, emergencyPhone: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {myFormStep === 2 && (
                        <div className="space-y-5">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Current Residence Address</label>
                            <input 
                              required 
                              type="text" 
                              value={myFormsData.currentAddress} 
                              onChange={(e) => setMyFormsData({...myFormsData, currentAddress: e.target.value})} 
                              className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Permanent Address</label>
                            <input 
                              required 
                              type="text" 
                              value={myFormsData.permanentAddress} 
                              onChange={(e) => setMyFormsData({...myFormsData, permanentAddress: e.target.value})} 
                              className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Bank Account Holder</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.holderName} 
                                onChange={(e) => setMyFormsData({...myFormsData, holderName: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Bank Name</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.bankName} 
                                onChange={(e) => setMyFormsData({...myFormsData, bankName: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Account Number</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.accountNumber} 
                                onChange={(e) => setMyFormsData({...myFormsData, accountNumber: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">IFSC Code</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.ifscCode} 
                                onChange={(e) => setMyFormsData({...myFormsData, ifscCode: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {myFormStep === 3 && (
                        <div className="space-y-5">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Highest Degree</label>
                              <input 
                                required 
                                type="text" 
                                placeholder="B.Tech CS / MCA" 
                                value={myFormsData.degree} 
                                onChange={(e) => setMyFormsData({...myFormsData, degree: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Institution University</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.collegeName} 
                                onChange={(e) => setMyFormsData({...myFormsData, collegeName: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Graduation Year</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.gradYear} 
                                onChange={(e) => setMyFormsData({...myFormsData, gradYear: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">CGPA or Score</label>
                              <input 
                                required 
                                type="text" 
                                value={myFormsData.cgpaPercentage} 
                                onChange={(e) => setMyFormsData({...myFormsData, cgpaPercentage: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>
                          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Professional Experience Summary Details</label>
                            <input 
                              required 
                              type="text" 
                              placeholder="Previous Company, Duration and Role" 
                              value={myFormsData.previousCompany} 
                              onChange={(e) => setMyFormsData({...myFormsData, previousCompany: e.target.value})} 
                              className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                            />
                          </div>
                        </div>
                      )}

                      {myFormStep === 4 && (
                        <div className="space-y-5">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Aadhaar Card Number</label>
                              <input 
                                required 
                                type="text" 
                                placeholder="12-digit number" 
                                value={myFormsData.aadhaarNumber} 
                                onChange={(e) => setMyFormsData({...myFormsData, aadhaarNumber: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">PAN Card ID</label>
                              <input 
                                required 
                                type="text" 
                                placeholder="10-digit alpha-numeric" 
                                value={myFormsData.panNumber} 
                                onChange={(e) => setMyFormsData({...myFormsData, panNumber: e.target.value})} 
                                className="w-full rounded-none border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]" 
                              />
                            </div>
                          </div>

                          <div className="border border-dashed p-5 rounded-none border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-center space-y-3">
                            <UploadCloud className="h-8 w-8 text-blue-500 mx-auto" />
                            <p className="font-bold">Attach Scanned Documents Files</p>
                            <p className="text-3xs text-slate-400">PDF, JPG format only. Max file size: 5MB.</p>
                            <div className="flex flex-wrap gap-2 justify-center">
                              <button type="button" onClick={() => handleMockUpload('idProofName', 'aadhaar_card_scanned_pdf')} className="p-1 px-2 border rounded hover:bg-white text-2xs inline-flex items-center space-x-1 font-semibold">
                                <span>Aadhaar/PAN</span>
                                {myFormsData.idProofName && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                              </button>
                              <button type="button" onClick={() => handleMockUpload('resumeName', 'professional_cv_latest_pdf')} className="p-1 px-2 border rounded hover:bg-white text-2xs inline-flex items-center space-x-1 font-semibold">
                                <span>Resume CV</span>
                                {myFormsData.resumeName && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                              </button>
                              <button type="button" onClick={() => handleMockUpload('educationCertificateName', 'convocation_degree_scanned_pdf')} className="p-1 px-2 border rounded hover:bg-white text-2xs inline-flex items-center space-x-1 font-semibold">
                                <span>Academic Certificate</span>
                                {myFormsData.educationCertificateName && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                              </button>
                            </div>
                          </div>

                          <button 
                            type="submit"
                            disabled={isFormSubmitting}
                            className="w-full py-3 bg-emerald-600 text-white font-bold rounded-none hover:bg-emerald-700 transition min-h-[44px]"
                          >
                            {isFormSubmitting ? 'Submitting details...' : 'Lock and Submit for Verification'}
                          </button>
                        </div>
                      )}
                    </form>
                  </div>
                ) : myOnboardingProfile.stage === 'VERIFICATION' ? (
                  /* Waiting for verification review */
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 leading-relaxed flex flex-col items-center justify-center">
                    <Laptop className="h-12 w-12 text-amber-500 mx-auto" />
                    <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-200">Credentials under verification review</h3>
                    <p className="text-xs text-slate-450 max-w-sm mx-auto">Your files have been locked. HR compliance and security auditors are matching details against system registries. We will notify you once overall status changes to Offer Released.</p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingSelfForms(true)}
                        className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Unlock & Edit My Info</span>
                      </button>
                    </div>
                  </div>
                ) : myOnboardingProfile.stage === 'OFFER_RELEASED' ? (
                  /* Offer letter signing pane */
                  <div className="rounded-xl border border-slate-205 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-200">Review and Accept Digital Offer Letter</h3>
                      <p className="text-xs text-slate-450">Please review terms of agreement. Sign in the text check box to acceptance.</p>
                    </div>

                    <div className="border p-6 rounded-lg bg-slate-50 text-slate-800 leading-relaxed text-xs space-y-3 font-serif">
                      <p className="font-sans font-bold text-center text-sm">OFFER OF EMPLOYMENT Engagement</p>
                      <p className="text-2xs">Date: Received Recently</p>
                      <p>Dear <strong className="font-bold">{myOnboardingProfile.fullName}</strong>,</p>
                      <p>We are pleased to offer you the position of <strong className="font-bold">{myOnboardingProfile.offer?.offeredRole || 'Associate Engineer'}</strong>. Compensation parameters established below:</p>
                      <ul className="list-disc pl-5 font-sans text-2xs py-2 space-y-1">
                        <li>Offered CTC: <strong>{myOnboardingProfile.offer?.compensation}</strong></li>
                        <li>Planned joining commencement date: <strong>{myOnboardingProfile.offer?.joiningDate}</strong></li>
                      </ul>
                      <p>Please type your full legal name below as a digital signature of acceptance to transition parameters.</p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-2xs font-extrabold text-slate-400">Legal Signature Name</label>
                        <input 
                          type="text"
                          placeholder="Type your full name exactly"
                          value={signatureText}
                          onChange={(e) => setSignatureText(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-2 text-xs outline-none"
                        />
                      </div>
                      <button
                        onClick={handleAcceptOffer}
                        className="w-full py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition"
                      >
                        Digitally Sign & Accept Engagement Partner Terms
                      </button>
                    </div>
                  </div>
                ) : (
                  /* JOINED or COMPLETED Checklist overview screen */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-xl border border-slate-205 bg-white p-5 space-y-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-850 dark:text-slate-200">IT Setup & Credentials Allocations</h4>
                        <p className="text-3xs text-slate-450">Corporate accounts provisioned for your employee footprint.</p>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-950">
                          <span className="text-slate-400">Company Email:</span>
                          <strong className="font-mono text-blue-600 font-bold">{myOnboardingProfile.checklist?.assignedEmail || 'Pending Assignment'}</strong>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-950">
                          <span className="text-slate-400">Allocated Laptop:</span>
                          <span className="font-bold">{myOnboardingProfile.checklist?.deviceAllocated || 'None'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-205 bg-white p-5 space-y-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-850 dark:text-slate-200">New Hire Welcome checklists</h4>
                        <p className="text-2xs text-slate-450">Track standard policy acknowledgments & training materials.</p>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />
                          <span>Aadhaar/PAN submissions success.</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4.5 w-4.5 text-emerald-605" />
                          <span>Digital Signature Accepted.</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`h-4.5 w-4.5 border rounded-full flex items-center justify-center shrink-0 ${
                            myOnboardingProfile.checklist?.welcomeKitSent ? 'bg-emerald-600 text-white border-transparent' : 'border-slate-300'
                          }`}>
                            {myOnboardingProfile.checklist?.welcomeKitSent && <Check className="h-3 w-3" />}
                          </span>
                          <span>Hiring kit & swag received confirmation.</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`h-4.5 w-4.5 border rounded-full flex items-center justify-center shrink-0 ${
                            myOnboardingProfile.checklist?.policyAcknowledged ? 'bg-emerald-600 text-white border-transparent' : 'border-slate-300'
                          }`}>
                            {myOnboardingProfile.checklist?.policyAcknowledged && <Check className="h-3 w-3" />}
                          </span>
                          <span>Corporate Security NDA acknowledged.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Fallback candidate register sheet if email does not match */
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4 max-w-lg mx-auto leading-relaxed shadow-sm">
              <ShieldCheck className="h-10 w-10 text-slate-500 mx-auto" />
              <h3 className="font-extrabold text-base text-slate-800">Active Onboarding Profile Not Identified</h3>
              <p className="text-xs text-slate-500">
                The authenticated account credentials do not match an active candidate file on the hiring dashboard. 
                Self-registration is disabled for secure corporate operations.
              </p>
              <div className="text-2xs bg-slate-50 border border-slate-200/60 p-3 rounded-lg text-slate-500 mt-2">
                Please contact your HR Representative or Operations Lead at <strong className="text-slate-700">{orgData?.emailAddress || `pingus@${emailDomain}`}</strong> to confirm your workspace credentials allocation.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== CREATE CANDIDATE MODAL DIALOG ==================== */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in shadow-2xl">
          <div className="w-full max-w-md rounded-none bg-white border border-slate-300 dark:border-slate-800 dark:bg-slate-900 p-6 space-y-5 leading-normal shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-widest">Shortlist New Candidate</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCandidate} className="space-y-5 text-xs font-semibold">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Candidate Full name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Yash Gupta"
                  value={newCandName}
                  onChange={(e) => setNewCandName(e.target.value)}
                  className="w-full rounded-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Personal Email</label>
                <input 
                  type="email" 
                  required
                  placeholder="e.g. ykgupta042@gmail.com"
                  value={newCandEmail}
                  onChange={(e) => setNewCandEmail(e.target.value)}
                  className="w-full rounded-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Employment Target Category</label>
                <select
                  value={newCandType}
                  onChange={(e) => setNewCandType(e.target.value as any)}
                  className="w-full rounded-none border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all dark:text-slate-100 min-h-[44px]"
                >
                  <option value="INTERN">Intern Role Track</option>
                  <option value="FULL_TIME">Full-Time Employee</option>
                  <option value="CONTRACT">Independent Contractor</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 border-t pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-none text-xs text-slate-600 dark:text-slate-300 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-none text-xs font-bold hover:bg-blue-700 transition"
                >
                  Confirm Shortlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
