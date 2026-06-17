export type OnboardingStage =
  | 'APPLICANT'
  | 'SELECTED'
  | 'DOCUMENTATION_PENDING'
  | 'VERIFICATION'
  | 'OFFER_RELEASED'
  | 'JOINED'
  | 'ONBOARDING_COMPLETED';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';

export interface OnboardingFormDetails {
  // Personal Details
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  bloodGroup?: string;

  // Emergency Contact
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;

  // Address
  currentAddress: string;
  permanentAddress: string;

  // Education
  degree: string;
  collegeName: string;
  gradYear: string;
  cgpaPercentage: string;

  // Skills & Experience
  skills: string; // comma separated
  previousCompany: string; // or college if none
  previousDuration: string;
  previousDesignation: string;

  // Bank details
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  holderName: string;

  // Upload status (flagging uploads with names/metadata)
  aadhaarNumber: string;
  panNumber: string;
  idProofName: string; 
  resumeName: string;
  educationCertificateName: string;
}

export interface VerificationDetails {
  aadhaarStatus: VerificationStatus;
  panStatus: VerificationStatus;
  resumeStatus: VerificationStatus;
  educationStatus: VerificationStatus;
  overallStatus: VerificationStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  notes?: string;
}

export interface OfferDetails {
  offeredRole: string;
  compensation: string; // annual LPA or stipend per month
  joiningDate: string;
  employmentType: EmploymentType;
  internshipDurationMonths?: number; // for interns only
  offerStatus: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED';
  signatureData?: string; // typed/drawn e-signature
  signedAt?: string;
  emailedAt?: string;
  templateType: 'STANDARD_OFFER' | 'INTERN_STIPEND' | 'EXECUTIVE_CONTRACT';
}

export interface JoiningChecklist {
  accountCreated: boolean;
  assignedEmail: string; // name@cyberbuds.in
  assignedPassword?: string; // Generated password for corporate credentials
  welcomeKitSent: boolean;
  deviceAllocated: string; // none, Laptop-MacBook, Laptop-ThinkPad, etc.
  policyAcknowledged: boolean;
  assignedTrainingId: string; // course-1 or course-2
}

export interface InternDetails {
  universityDetails: string;
  mentorId?: string;
  mentorName?: string;
  evaluationCompleted: boolean;
  evaluationScore?: {
    technical: number; // 1-10
    communication: number; // 1-10
    completion: number; // 1-10
    feedback: string;
  };
  completionCertificateIssued: boolean;
  completionCertificateHash?: string;
}

export interface EmployeeDetails {
  probationDurationMonths: number; // typical 3 or 6
  probationStatus: 'UNDER_PROBATION' | 'PROBATION_PASSED' | 'PROBATION_EXTENDED';
  departmentHierarchy: string; // e.g. "Engineering > Web Team"
  payrollStatus: 'SETUP_PENDING' | 'ACTIVE' | 'ON_HOLD';
}

export interface OnboardingTimelineEvent {
  id: string;
  stage: OnboardingStage;
  timestamp: string;
  message: string;
  updatedBy: string;
}

export interface OnboardingProfile {
  id: string; // Maps to candidateUid/userId or random ID
  userId?: string; // Set when Candidate registers or becomes a real employee
  fullName: string;
  email: string;
  stage: OnboardingStage;
  employmentType: EmploymentType;
  appliedDate: string;
  
  // Modules
  forms?: OnboardingFormDetails;
  verification?: VerificationDetails;
  offer?: OfferDetails;
  checklist?: JoiningChecklist;
  internDetails?: InternDetails;
  employeeDetails?: EmployeeDetails;
  
  // Activity Ledger
  timeline: OnboardingTimelineEvent[];
}
