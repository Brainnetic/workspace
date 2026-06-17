import { SalaryStructure, Payslip, AttendancePayrollSummary } from '@/types/payroll.types';

/**
 * Calculates attendance-based modifications for a monthly payroll cycle
 */
export function calculateAttendancePayroll(
  salary: SalaryStructure,
  attendance: {
    totalWorkingDays: number;
    present: number;
    leaves: number;
    unpaidLeaves: number;
    halfDays: number;
    lateArrivals: number;
    overtimeHours: number;
  },
  baseRatePerHour: number = (salary.basic / 160) // assuming 160 hours monthly standard
): AttendancePayrollSummary {
  const presentDays = attendance.present;
  const totalWorkingDays = attendance.totalWorkingDays;
  const leavesTaken = attendance.leaves;
  const unpaidLeaves = attendance.unpaidLeaves;
  const halfDays = attendance.halfDays;
  const lateArrivals = attendance.lateArrivals;
  const overtimeHours = attendance.overtimeHours;

  // 1. Calculations: Daily and Hourly rate
  const dailyRate = (salary.basic + salary.hra + salary.allowances) / totalWorkingDays;
  const overtimeRatePerHour = Number((baseRatePerHour * 1.5).toFixed(2)); // Overtime is 1.5x normal rate
  const calculatedOvertimePay = Number((overtimeHours * overtimeRatePerHour).toFixed(2));

  // 2. Deduction Calculations
  // Unpaid leaves take full daily deduction
  const leaveDeductions = Number((unpaidLeaves * dailyRate).toFixed(2));
  
  // Half-days take half daily deduction
  const halfDayDeductions = Number((halfDays * 0.5 * dailyRate).toFixed(2));

  // Late penalties: standard corporate policy - excess of 3 late arrivals triggers flat penalty or 0.25 day deduction per excessive late checkin
  const latePenalties = lateArrivals > 3 
    ? Number(((lateArrivals - 3) * 0.25 * dailyRate).toFixed(2)) 
    : 0;

  return {
    userId: salary.userId,
    totalWorkingDays,
    presentDays,
    leavesTaken,
    unpaidLeaves,
    halfDays,
    lateArrivals,
    overtimeHours,
    overtimeRatePerHour,
    calculatedOvertimePay,
    leaveDeductions: Number((leaveDeductions + halfDayDeductions).toFixed(2)),
    latePenalties
  };
}

/**
 * Derives a full payslip breakdown with statutory taxes and custom supplements
 */
export function generatePayslipBreakdown(
  salary: SalaryStructure,
  attendance: AttendancePayrollSummary,
  extra: {
    month: string;
    year: number;
    userName: string;
    userRole: string;
    department: string;
    bonuses: number;
    reimbursements: number;
    incentives: number;
    otherDeductions: number;
    paymentMode?: string;
    paymentDetails?: string;
  }
): Payslip {
  // Earnings calculations
  const basic = salary.basic;
  const hra = salary.hra;
  const allowances = salary.allowances;
  const overtimePay = attendance.calculatedOvertimePay;
  const bonuses = extra.bonuses;
  const incentives = extra.incentives;
  const reimbursements = extra.reimbursements;

  const grossEarnings = Number((basic + hra + allowances + overtimePay + bonuses + incentives + reimbursements).toFixed(2));

  // Statutory Deductions
  // PF: 12% of basic
  const pfDeduction = Number((basic * salary.pfRate).toFixed(2));
  // ESI: 0.75% of gross elements (for standard brackets)
  const esiDeduction = salary.employmentType === 'INTERN' ? 0 : Number((grossEarnings * salary.esiRate).toFixed(2));
  // TDS: TDS percentage of gross earnings
  const tdsDeduction = Number((grossEarnings * salary.tdsPercent).toFixed(2));
  // Professional Tax: flat monthly element (e.g., ₹200)
  const ptDeduction = salary.employmentType === 'INTERN' ? 0 : salary.professionalTax;

  const leaveDeductions = attendance.leaveDeductions;
  const latePenalties = attendance.latePenalties;
  const otherDeductions = salary.otherDeductions + extra.otherDeductions;

  const totalDeductions = Number((pfDeduction + esiDeduction + tdsDeduction + ptDeduction + leaveDeductions + latePenalties + otherDeductions).toFixed(2));
  
  // Net Payable
  const netPayable = Math.max(0, Number((grossEarnings - totalDeductions).toFixed(2)));

  // Secure validation tracking identifiers
  const randomBlockHex = Math.floor(100000 + Math.random() * 900000);
  const docId = `PAY-CB-${extra.year}-${randomBlockHex}`;
  const verificationHash = `cb_ledger_${Math.random().toString(16).substr(2, 16)}`;

  return {
    id: docId,
    userId: salary.userId,
    userName: extra.userName,
    userRole: extra.userRole,
    department: extra.department,
    month: extra.month,
    year: extra.year,
    status: 'DRAFT',
    
    basic,
    hra,
    allowances,
    overtimePay,
    bonuses,
    incentives,
    reimbursements,
    grossEarnings,

    pfDeduction,
    esiDeduction,
    tdsDeduction,
    ptDeduction,
    leaveDeductions,
    latePenalties,
    otherDeductions,
    totalDeductions,

    netPayable,

    paymentMode: extra.paymentMode || 'BANK_TRANSFER',
    paymentDetails: extra.paymentDetails || 'CyberBuds Ledger Transfer Node-04',
    processedAt: new Date().toISOString().split('T')[0],
    processedBy: 'Payroll Auto-Scheduler',
    verificationHash,
    docId,
    qrCodeSeed: `https://cyberbuds.in/verify/payslip/${verificationHash}`
  };
}

/**
 * Standard templates presets of compensations used by CyberBuds Private Limited
 */
export const DEFAULT_SALARY_STRUCTURES: Record<string, Omit<SalaryStructure, 'userId' | 'userDisplayName' | 'userRole'>> = {
  INTERN_DEFAULT: {
    employmentType: 'INTERN',
    ctc: 360000,
    basic: 30000,
    hra: 0,
    allowances: 0,
    variablePayPercent: 0,
    pfRate: 0,
    esiRate: 0,
    tdsPercent: 0,
    professionalTax: 0,
    otherDeductions: 0,
    updatedAt: '2026-05-29',
    updatedBy: 'System Admin'
  },
  EMPLOYEE_JUNIOR: {
    employmentType: 'FULL_TIME',
    ctc: 600000,
    basic: 25000,
    hra: 10000,
    allowances: 15000,
    variablePayPercent: 0.1,
    pfRate: 0.12,
    esiRate: 0.0075,
    tdsPercent: 0.05,
    professionalTax: 200,
    otherDeductions: 0,
    updatedAt: '2026-05-29',
    updatedBy: 'System Admin'
  },
  EMPLOYEE_SENIOR: {
    employmentType: 'FULL_TIME',
    ctc: 1200000,
    basic: 50000,
    hra: 20000,
    allowances: 30000,
    variablePayPercent: 0.15,
    pfRate: 0.12,
    esiRate: 0.0075,
    tdsPercent: 0.1,
    professionalTax: 200,
    otherDeductions: 0,
    updatedAt: '2026-05-29',
    updatedBy: 'System Admin'
  },
  MANAGER_DEFAULT: {
    employmentType: 'FULL_TIME',
    ctc: 1800000,
    basic: 75000,
    hra: 30000,
    allowances: 45000,
    variablePayPercent: 0.2,
    pfRate: 0.12,
    esiRate: 0.0075,
    tdsPercent: 0.15,
    professionalTax: 200,
    otherDeductions: 0,
    updatedAt: '2026-05-29',
    updatedBy: 'System Admin'
  }
};
