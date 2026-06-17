export interface AddressInfo {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface OrganizationDetails {
  industryType: string;
  companySize: string;
  foundedYear: string;
  timeZone: string;
  currency: string;
  workingDays: string[];
}

export interface SocialLinks {
  linkedin: string;
  facebook: string;
  instagram: string;
  twitterX: string;
  youtube: string;
}

export interface BrandingSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  faviconUrl: string;
  loginBannerUrl: string;
  dashboardBannerUrl: string;
  emailHeaderLogoUrl: string;
}

export interface HrConfiguration {
  employeeIdFormat: string;
  internIdFormat: string;
  certificateFormat: string;
  offerLetterFormat: string;
  experienceLetterFormat: string;
}

export interface PublicHoliday {
  name: string;
  date: string;
}

export interface AttendanceSettings {
  officeStartTime: string;
  officeEndTime: string;
  gracePeriod: number; // in minutes
  weeklyOffDays: string[];
  publicHolidays: PublicHoliday[];
  halfDayRules: string;
  overtimeRules: string;
}

export interface LeaveSettings {
  annualLeaveCount: number;
  sickLeaveCount: number;
  casualLeaveCount: number;
  maternityLeaveCount: number;
  internshipLeaveCount: number;
  approvalWorkflow: 'Manager Approval' | 'HR Approval' | 'Multi-Level Approval';
}

export interface OnboardingSettings {
  defaultEmployeeTrainingPath: string;
  defaultInternTrainingPath: string;
  requiredDocuments: string[];
  mandatoryAcknowledgements: string[];
  welcomeEmailTemplate: string;
  autoAccountCreation: boolean;
}

export interface DocumentSettings {
  companySealUrl: string;
  hrSignatureUrl: string;
  directorSignatureUrl: string;
}

export interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  secure: boolean;
}

export interface EmailSettings {
  smtpSettings: SmtpSettings;
  senderName: string;
  senderEmail: string;
  replyToEmail: string;
  welcomeTemplate: string;
  offerTemplate: string;
  trainingTemplate: string;
  certificateTemplate: string;
  leaveApprovalTemplate: string;
}

export interface OrganizationProfile {
  companyName: string;
  legalName: string;
  logoUrl: string;
  bannerUrl: string;
  tagline: string;
  websiteUrl: string;
  emailAddress: string;
  contactNumber: string;
  alternateContactNumber: string;
  gstNumber: string;
  panNumber: string;
  cinNumber: string;
  companyRegistrationNumber: string;
  
  address: AddressInfo;
  details: OrganizationDetails;
  socialLinks: SocialLinks;
  branding: BrandingSettings;
  hrConfig: HrConfiguration;
  attendance: AttendanceSettings;
  leave: LeaveSettings;
  onboarding: OnboardingSettings;
  documents: DocumentSettings;
  email: EmailSettings;
  
  updatedAt?: string;
  updatedBy?: string;
}
