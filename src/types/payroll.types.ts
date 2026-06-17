export type PayrollStatus = 'DRAFT' | 'HR_REVIEW' | 'APPROVED' | 'PAID' | 'FAILED';

export interface SalaryStructure {
  userId: string;
  userDisplayName: string;
  userRole: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
  ctc: number; // Cost to Company (Annual)
  basic: number; // Monthly Base Salary / monthly stipend for interns
  hra: number; // House Rent Allowance
  allowances: number; // Transport, Medical, Special Allowance etc.
  variablePayPercent: number; // Performance link percentage
  pfRate: number; // Provident Fund rate (default placeholder 12%)
  esiRate: number; // ESI rate (default placeholder 0.75%)
  tdsPercent: number; // Tax Deducted at Source percentage
  professionalTax: number; // PT flat rate (e.g. ₹200)
  otherDeductions: number; // Personal / loan recovery
  updatedAt: string;
  updatedBy: string;
}

export interface BankAccountDetails {
  userId: string;
  holderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId?: string;
  paymentMode: 'BANK_TRANSFER' | 'UPI' | 'CASH';
  updatedAt: string;
}

export interface InternStipendTracker {
  userId: string;
  displayName: string;
  stipendAmount: number;
  durationMonths: number;
  startDate: string;
  endDate: string;
  mentorName: string;
  performanceIncentives: number;
  payoutHistory: {
    month: string;
    year: number;
    amount: number;
    status: 'PAID' | 'PENDING';
    paidDate?: string;
  }[];
}

export interface AttendancePayrollSummary {
  userId: string;
  totalWorkingDays: number;
  presentDays: number;
  leavesTaken: number;
  unpaidLeaves: number;
  halfDays: number;
  lateArrivals: number;
  overtimeHours: number;
  overtimeRatePerHour: number;
  calculatedOvertimePay: number;
  leaveDeductions: number;
  latePenalties: number;
}

export interface Payslip {
  id: string; // Unique Document ID like OFR-CB-2026-00451 or PAY-CB-2026-00451
  userId: string;
  userName: string;
  userRole: string;
  department: string;
  month: string; // e.g. "May"
  year: number; // e.g. 2101 or 2026
  status: PayrollStatus;
  
  // Income Components
  basic: number;
  hra: number;
  allowances: number;
  overtimePay: number;
  bonuses: number;
  incentives: number;
  reimbursements: number;
  grossEarnings: number;

  // Deductions
  pfDeduction: number;
  esiDeduction: number;
  tdsDeduction: number;
  ptDeduction: number;
  leaveDeductions: number;
  latePenalties: number;
  otherDeductions: number;
  totalDeductions: number;

  // Net Payout
  netPayable: number;
  
  // Metadata & Audit
  paymentMode: string;
  paymentDetails: string; // Bank details representation
  processedAt: string;
  processedBy: string;
  approvedAt?: string;
  approvedBy?: string;
  verificationHash: string;
  docId: string; // Unique ID formatted
  qrCodeSeed: string; // Verification token path URL
}

export interface PayrollRun {
  id: string; // e.g. "PR-2026-05"
  month: string;
  year: number;
  status: PayrollStatus;
  totalGrossPayout: number;
  totalDeductions: number;
  totalNetPayout: number;
  totalRecords: number;
  processedAt: string;
  processedBy: string;
  approvedAt?: string;
  approvedBy?: string;
  departmentBreakdown: Record<string, number>;
}

export interface PayrollBonus {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  type: 'PERFORMANCE' | 'FESTIVAL' | 'REFERRAL' | 'KPI_REWARD';
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  createdAt: string;
}

export interface PayrollDeduction {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  type: 'ADVANCE_RECOVERY' | 'LOAN_RECOVERY' | 'EQUIPMENT_DEDUCTION' | 'CUSTOM';
  reason: string;
  status: 'ACTIVE' | 'SETTLED' | 'CANCELLED';
  createdAt: string;
}

export interface PayrollReimbursement {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  category: 'TRAVEL' | 'INTERNET' | 'CLIENT_MEET' | 'HARDWARE' | 'OTHER';
  description: string;
  receiptUrl?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  createdAt: string;
}

export interface PayrollAnalytics {
  monthlyExpenses: { month: string; amount: number; year: number }[];
  headcountByDepartment: Record<string, number>;
  totalStipendPayments: number;
  totalSalaryPayments: number;
  paidUnpaidCount: { paidCount: number; unpaidCount: number };
}
