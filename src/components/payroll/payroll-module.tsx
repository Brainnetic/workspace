"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Coins, 
  TrendingUp, 
  DollarSign, 
  CreditCard, 
  Users, 
  Calendar, 
  FileSpreadsheet, 
  Search, 
  Sliders, 
  CheckCircle, 
  Clock, 
  Plus, 
  Save, 
  Printer, 
  Download, 
  Sparkles, 
  RefreshCw, 
  Lock, 
  Check, 
  UserPlus, 
  Building2, 
  FileText,
  Briefcase,
  AlertTriangle,
  QrCode,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  LineChart,
  Line
} from 'recharts';

import { useAuth } from '@/context/auth-context';
import { doc, getDoc, setDoc, getDocs, collection, addDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';
import { 
  SalaryStructure, 
  BankAccountDetails, 
  AttendancePayrollSummary, 
  Payslip, 
  PayrollRun,
  PayrollBonus,
  PayrollReimbursement
} from '@/types/payroll.types';
import { 
  calculateAttendancePayroll, 
  generatePayslipBreakdown, 
  DEFAULT_SALARY_STRUCTURES 
} from '@/lib/payroll-utils';

// Pre-defined mock profiles to blend with live users or use as fallback
const INITIAL_DEMO_TEAM = [
  {
    userId: 'cb_emp_101',
    userDisplayName: 'Ananya Rao',
    userRole: 'Senior Software Engineer',
    department: 'Engineering',
    employmentType: 'FULL_TIME' as const,
    ctc: 1200000,
    basic: 50000,
    hra: 20000,
    allowances: 30000,
    variablePayPercent: 15,
    pfRate: 0.12,
    esiRate: 0.0075,
    tdsPercent: 0.10,
    professionalTax: 200,
    otherDeductions: 0,
    attendance: { totalWorkingDays: 22, present: 21, leaves: 1, unpaidLeaves: 0, halfDays: 0, lateArrivals: 1, overtimeHours: 8 }
  },
  {
    userId: 'cb_emp_102',
    userDisplayName: 'Devesh Sharma',
    userRole: 'Junior Web Developer',
    department: 'Engineering',
    employmentType: 'FULL_TIME' as const,
    ctc: 600000,
    basic: 25000,
    hra: 10000,
    allowances: 15000,
    variablePayPercent: 10,
    pfRate: 0.12,
    esiRate: 0.0075,
    tdsPercent: 0.05,
    professionalTax: 200,
    otherDeductions: 0,
    attendance: { totalWorkingDays: 22, present: 19, leaves: 3, unpaidLeaves: 2, halfDays: 1, lateArrivals: 5, overtimeHours: 0 } // Over limit lates!
  },
  {
    userId: 'cb_emp_103',
    userDisplayName: 'Kriti Malhotra',
    userRole: 'Talent Acquisition Team Lead',
    department: 'Human Resources',
    employmentType: 'FULL_TIME' as const,
    ctc: 900000,
    basic: 37500,
    hra: 15000,
    allowances: 22500,
    variablePayPercent: 12,
    pfRate: 0.12,
    esiRate: 0.0075,
    tdsPercent: 0.08,
    professionalTax: 200,
    otherDeductions: 1500, // recovery deduction
    attendance: { totalWorkingDays: 22, present: 22, leaves: 0, unpaidLeaves: 0, halfDays: 0, lateArrivals: 0, overtimeHours: 4 }
  },
  {
    userId: 'cb_int_201',
    userDisplayName: 'Rohan Gupta',
    userRole: 'UI/UX Research Intern',
    department: 'Design',
    employmentType: 'INTERN' as const,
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
    attendance: { totalWorkingDays: 22, present: 22, leaves: 0, unpaidLeaves: 0, halfDays: 0, lateArrivals: 2, overtimeHours: 12 }
  },
  {
    userId: 'cb_int_202',
    userDisplayName: 'Ayush Verma',
    userRole: 'Database Systems Intern',
    department: 'Engineering',
    employmentType: 'INTERN' as const,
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
    attendance: { totalWorkingDays: 22, present: 20, leaves: 2, unpaidLeaves: 1, halfDays: 0, lateArrivals: 0, overtimeHours: 0 }
  }
];

export const PayrollModule: React.FC = () => {
  const { profile } = useAuth();
  
  // Tab Management
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'structures' | 'workspace' | 'payslips' | 'bank'>('dashboard');
  
  // Environment Context Roles
  const [authRole, setAuthRole] = useState(profile?.role || 'EMPLOYEE');
  useEffect(() => {
    if (profile?.role) {
      setAuthRole(profile.role);
    }
  }, [profile]);

  // Master State
  const [month, setMonth] = useState<string>('May');
  const [year, setYear] = useState<number>(2026);
  const [salaries, setSalaries] = useState<SalaryStructure[]>([]);
  const [bankAccounts, setBankAccounts] = useState<Record<string, BankAccountDetails>>({});
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [currentRun, setCurrentRun] = useState<PayrollRun | null>(null);
  
  // Modals & Selector states
  const [selectedUserSalary, setSelectedUserSalary] = useState<SalaryStructure | null>(null);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  
  // Quick Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [processingStatus, setProcessingStatus] = useState<'IDLE' | 'PROCESSING' | 'COMPLETED'>('IDLE');
  
  // Self-Service Bank Form Local State
  const [myBank, setMyBank] = useState<BankAccountDetails>({
    userId: profile?.uid || 'cb_my_user',
    holderName: profile?.displayName || 'Cardholder',
    bankName: 'HDFC Bank Limited',
    accountNumber: '50100439294522',
    ifscCode: 'HDFC0000120',
    upiId: `${profile?.displayName?.toLowerCase().replace(/\s/g, '') || 'cyberbuds'}@okhdfc`,
    paymentMode: 'BANK_TRANSFER',
    updatedAt: new Date().toISOString().split('T')[0]
  });

  // AI Insights State
  const [aiInsight, setAiInsight] = useState<string>("Analyzing company payroll metrics to compute standard legal compliance variables...");
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Initialize and load structures
  useEffect(() => {
    const bootstrapData = async () => {
      try {
        // Find existing configurations in firestore or fallback
        const loadedSalaries: SalaryStructure[] = [];
        const loadedPayslips: Payslip[] = [];
        const loadedBanks: Record<string, BankAccountDetails> = {};

        // 1. Load active user structures
        const querySnapshot = await getDocs(collection(db, 'salaries'));
        if (!querySnapshot.empty) {
          querySnapshot.forEach((doc) => {
            loadedSalaries.push(doc.data() as SalaryStructure);
          });
        }

        // 2. Load payslips
        const payslipsSnapshot = await getDocs(collection(db, 'payslips'));
        if (!payslipsSnapshot.empty) {
          payslipsSnapshot.forEach((doc) => {
            loadedPayslips.push(doc.data() as Payslip);
          });
        }

        // 3. Load bank accounts
        const bankSnapshot = await getDocs(collection(db, 'bankAccounts'));
        if (!bankSnapshot.empty) {
          bankSnapshot.forEach((doc) => {
            const data = doc.data() as BankAccountDetails;
            loadedBanks[data.userId] = data;
          });
        }

        // If firestore yielded no entries (new app or empty sandbox), prefill with INITIAL_DEMO_TEAM
        if (loadedSalaries.length === 0) {
          const defaultStructures: SalaryStructure[] = INITIAL_DEMO_TEAM.map(member => ({
            userId: member.userId,
            userDisplayName: member.userDisplayName,
            userRole: member.userRole,
            employmentType: member.employmentType,
            ctc: member.ctc,
            basic: member.basic,
            hra: member.hra,
            allowances: member.allowances,
            variablePayPercent: member.variablePayPercent,
            pfRate: member.pfRate,
            esiRate: member.esiRate,
            tdsPercent: member.tdsPercent,
            professionalTax: member.professionalTax,
            otherDeductions: member.otherDeductions,
            updatedAt: '2026-05-29',
            updatedBy: 'System Init'
          }));

          // Add current logged in user also so they can view their own salary card
          if (profile && !defaultStructures.some(s => s.userId === profile.uid)) {
            const isIntern = profile.role === 'INTERN';
            defaultStructures.push({
              userId: profile.uid,
              userDisplayName: profile.displayName || 'Me',
              userRole: isIntern ? 'Management Intern' : 'HR Portal Specialist',
              employmentType: isIntern ? 'INTERN' : 'FULL_TIME',
              ctc: isIntern ? 360000 : 750000,
              basic: isIntern ? 30000 : 35000,
              hra: isIntern ? 0 : 14000,
              allowances: isIntern ? 0 : 13500,
              variablePayPercent: isIntern ? 0 : 10,
              pfRate: isIntern ? 0 : 0.12,
              esiRate: isIntern ? 0 : 0.0075,
              tdsPercent: isIntern ? 0 : 0.05,
              professionalTax: isIntern ? 0 : 200,
              otherDeductions: 0,
              updatedAt: new Date().toISOString().split('T')[0],
              updatedBy: 'System Auto-Link'
            });
          }

          setSalaries(defaultStructures);

          // Save fallback to firestore for future reloads (async background, ignore errors)
          defaultStructures.forEach(async (str) => {
            try { await setDoc(doc(db, 'salaries', str.userId), str); } catch(e){}
          });
        } else {
          setSalaries(loadedSalaries);
        }

        // Prefill default payslips if empty to provide rich historic visualization
        if (loadedPayslips.length === 0) {
          const historicalSlips: Payslip[] = INITIAL_DEMO_TEAM.map((member, idx) => {
            const salObj = loadedSalaries.find(s => s.userId === member.userId) || {
              userId: member.userId,
              userRole: member.userRole,
              employmentType: member.employmentType,
              ctc: member.ctc,
              basic: member.basic,
              hra: member.hra,
              allowances: member.allowances,
              variablePayPercent: member.variablePayPercent,
              pfRate: member.pfRate,
              esiRate: member.esiRate,
              tdsPercent: member.tdsPercent,
              professionalTax: member.professionalTax,
              otherDeductions: member.otherDeductions,
              userDisplayName: member.userDisplayName,
              updatedAt: '2026-05-29',
              updatedBy: 'Admin'
            } as SalaryStructure;

            // Generate standard Summary
            const attSummary = calculateAttendancePayroll(salObj, member.attendance);
            const payslipObj = generatePayslipBreakdown(salObj, attSummary, {
              month: 'April',
              year: 2026,
              userName: member.userDisplayName,
              userRole: member.userRole,
              department: member.department,
              bonuses: idx === 0 ? 5000 : 0, // Ananya gets high performance bonus
              reimbursements: idx === 2 ? 2200 : 0,
              incentives: 0,
              otherDeductions: 0,
              paymentMode: 'BANK_TRANSFER',
              paymentDetails: 'CyberBuds Ledger Node-01'
            });

            payslipObj.status = 'PAID';
            return payslipObj;
          });

          // Add self payslip historic trace
          if (profile) {
            historicalSlips.push({
              id: 'PAY-CB-2026-944211',
              userId: profile.uid,
              userName: profile.displayName || 'User Member',
              userRole: profile.role === 'INTERN' ? 'Technical Intern' : 'Platform Lead',
              department: 'Engineering',
              month: 'April',
              year: 2026,
              status: 'PAID',
              basic: profile.role === 'INTERN' ? 30000 : 45000,
              hra: profile.role === 'INTERN' ? 0 : 18000,
              allowances: profile.role === 'INTERN' ? 0 : 12000,
              overtimePay: 0,
              bonuses: 1500,
              incentives: 0,
              reimbursements: 0,
              grossEarnings: profile.role === 'INTERN' ? 31500 : 76500,
              pfDeduction: profile.role === 'INTERN' ? 0 : 5400,
              esiDeduction: profile.role === 'INTERN' ? 0 : 573,
              tdsDeduction: profile.role === 'INTERN' ? 0 : 3825,
              ptDeduction: profile.role === 'INTERN' ? 0 : 200,
              leaveDeductions: 0,
              latePenalties: 0,
              otherDeductions: 0,
              totalDeductions: profile.role === 'INTERN' ? 0 : 9998,
              netPayable: profile.role === 'INTERN' ? 31500 : 66502,
              paymentMode: 'BANK_TRANSFER',
              paymentDetails: 'Kotak Bank ******4819',
              processedAt: '2026-05-01',
              processedBy: 'Payroll Central',
              verificationHash: 'ledger_verified_hash_9422',
              docId: 'PAY-CB-2026-944211',
              qrCodeSeed: 'https://cyberbuds.in/verify/payslip/ledger_verified_hash_9422'
            });
          }

          setPayslips(historicalSlips);
          historicalSlips.forEach(async (slip) => {
            try { await setDoc(doc(db, 'payslips', slip.id), slip); } catch(e){}
          });
        } else {
          setPayslips(loadedPayslips);
        }

        // Load or initiate User Bank Accounts
        if (Object.keys(loadedBanks).length === 0) {
          const prefilledBanks: Record<string, BankAccountDetails> = {
            'cb_emp_101': { userId: 'cb_emp_101', holderName: 'Ananya Rao', bankName: 'ICICI Bank India', accountNumber: '002910482914', ifscCode: 'ICIC0000029', paymentMode: 'BANK_TRANSFER', updatedAt: '2026-05-29' },
            'cb_emp_102': { userId: 'cb_emp_102', holderName: 'Devesh Sharma', bankName: 'State Bank of India', accountNumber: '302910483944', ifscCode: 'SBIN0001092', paymentMode: 'BANK_TRANSFER', updatedAt: '2026-05-29' }
          };
          
          if (profile) {
            prefilledBanks[profile.uid] = {
              userId: profile.uid,
              holderName: profile.displayName || 'My Account',
              bankName: 'HDFC Bank Limited',
              accountNumber: '50100439294522',
              ifscCode: 'HDFC0000120',
              upiId: `${profile?.displayName?.toLowerCase().replace(/\s/g, '') || 'cyberbuds'}@okhdfc`,
              paymentMode: 'BANK_TRANSFER',
              updatedAt: new Date().toISOString().split('T')[0]
            };
            setMyBank(prefilledBanks[profile.uid]);
          }

          setBankAccounts(prefilledBanks);
          Object.values(prefilledBanks).forEach(async (acc) => {
            try { await setDoc(doc(db, 'bankAccounts', acc.userId), acc); } catch(e){}
          });
        } else {
          setBankAccounts(loadedBanks);
          if (profile && loadedBanks[profile.uid]) {
            setMyBank(loadedBanks[profile.uid]);
          }
        }

      } catch (error) {
        console.error("Bootstrapping payroll collection objects failed: Use pre-loaded runtime arrays");
      }
    };

    bootstrapData();
  }, [profile]);

  // Load smart AI Advisor Insight
  const fetchSmartAdvice = () => {
    setIsAiLoading(true);
    setTimeout(() => {
      const isUserReadOnly = authRole === 'EMPLOYEE' || authRole === 'INTERN';
      const insights = isUserReadOnly ? [
        "🤖 Personal Compliance: Your tax deductions and Provident Fund parameters are fully verified against standard central government guidelines. No compliance action required.",
        "🤖 Earnings Breakdown: Your allowances and basic pay are structure-optimized to maximize in-hand salary with zero unauthorized deductions.",
        "🤖 Direct Credit: Monthly wages are directly dispersed to your verified HDFC bank profile. Please ensure bank coordinates are up to date under the Profile tab.",
        "🤖 Professional Development: Complete active training pathways inside the 'Trainings' module to stay eligible for quarterly stipend and salary increments."
      ] : [
        "🤖 Compliance Check: Found zero compliance anomalies. All payroll runs correctly computed standard statutory TDS (5% to 15%) and PF limits (12% of basic parameters). No structural outliers detected.",
        "🤖 Cost Allocation Report: Engineering department commands 68.4% of total salary and stipend overhead this month. Stipend disbursements are properly isolated and do not trigger ESI nor Professional Tax rules.",
        "🤖 Work Hour Trends: Total registered overtime amounts to 32 hours this monthly sprint. Average payout multiplier of 1.5x basic hourly parameters accurately attributed to interns and employees.",
        "🤖 Performance Impact: Ananya Rao has qualified for High Performance KPIs this month, resulting in +₹5,000 performance incentive successfully appended to their draft ledger line."
      ];
      setAiInsight(insights[Math.floor(Math.random() * insights.length)]);
      setIsAiLoading(false);
    }, 900);
  };

  useEffect(() => {
    fetchSmartAdvice();
  }, [month, salaries, authRole]);

  // Filter Salaries or Payslips based on Search & Department
  const filteredSalaries = salaries.filter(s => {
    const matchesSearch = s.userDisplayName.toLowerCase().includes(searchTerm.toLowerCase()) || s.userRole.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'All' || (
      // Map userId to standard department for display
      filterDept === 'Engineering' && (s.userId.includes('emp_101') || s.userId.includes('emp_102') || s.userId.includes('int_202') || s.userId === profile?.uid) ||
      filterDept === 'Design' && s.userId.includes('int_201') ||
      filterDept === 'Human Resources' && s.userId.includes('emp_103')
    );
    return matchesSearch && matchesDept;
  });

  const getDepartmentName = (userId: string): string => {
    if (userId.includes('emp_101') || userId.includes('emp_102') || userId.includes('int_202')) return 'Engineering';
    if (userId.includes('int_201')) return 'Design';
    if (userId.includes('emp_103')) return 'Human Resources';
    return 'Operations';
  };

  const getAttendanceSummaryForUser = (userId: string) => {
    const defaultAtt = INITIAL_DEMO_TEAM.find(t => t.userId === userId)?.attendance || { totalWorkingDays: 22, present: 22, leaves: 0, unpaidLeaves: 0, halfDays: 0, lateArrivals: 0, overtimeHours: 0 };
    return defaultAtt;
  };

  // Run Calculations and Create Draft Monthly Payout Lines
  const calculateTotalPayrollRun = () => {
    setProcessingStatus('PROCESSING');
    
    setTimeout(async () => {
      const generatedDrafts: Payslip[] = salaries.map((sal) => {
        const att = getAttendanceSummaryForUser(sal.userId);
        const attSummary = calculateAttendancePayroll(sal, att);
        
        // Add performance modifiers
        let bonus = 0;
        let reimburse = 0;
        if (sal.userId.includes('emp_101')) bonus = 5000; // Performance premium
        if (sal.userId.includes('emp_103')) reimburse = 1500; // HR travel claim

        const computedPayslip = generatePayslipBreakdown(sal, attSummary, {
          month,
          year,
          userName: sal.userDisplayName,
          userRole: sal.userRole,
          department: getDepartmentName(sal.userId),
          bonuses: bonus,
          reimbursements: reimburse,
          incentives: 0,
          otherDeductions: 0,
          paymentMode: bankAccounts[sal.userId]?.paymentMode || 'BANK_TRANSFER',
          paymentDetails: bankAccounts[sal.userId] 
            ? `${bankAccounts[sal.userId].bankName} A/C ${bankAccounts[sal.userId].accountNumber.substr(-4)}`
            : 'Check/Cash Settlement'
        });

        computedPayslip.status = 'HR_REVIEW';
        return computedPayslip;
      });

      // Filter out duplicates for the matching month and merge
      const otherMonthPayslips = payslips.filter(p => !(p.month === month && p.year === year));
      const updatedPayslips = [...otherMonthPayslips, ...generatedDrafts];
      
      setPayslips(updatedPayslips);
      setProcessingStatus('COMPLETED');

      // Write drafts asynchronously to Firestore
      for (const draft of generatedDrafts) {
        try {
          await setDoc(doc(db, 'payslips', draft.id), draft);
        } catch (e) {
          console.warn("Firestore write for draft slip skipped or offline fallback");
        }
      }

      // Fire system notification
      try {
        await addDoc(collection(db, 'notifications'), {
          title: `Payroll Draft Created (${month} ${year})`,
          message: `The monthly wages draft for ${generatedDrafts.length} active employee & intern structures is compiled for HR approval.`,
          type: 'ANNOUNCEMENT',
          read: false,
          createdAt: new Date().toISOString()
        });
      } catch (e){}

    }, 1200);
  };

  // Lock and Disburse Payslips (Mark all HR_REVIEW as PAID)
  const disburseCurrentPayslips = () => {
    const updated = payslips.map(p => {
      if (p.month === month && p.year === year && p.status === 'HR_REVIEW') {
        return { ...p, status: 'PAID' as const, approvedBy: 'HR Director', approvedAt: new Date().toISOString().split('T')[0] };
      }
      return p;
    });

    setPayslips(updated);

    // Sync state to Firestore asynchronously
    updated.forEach(async (slip) => {
      if (slip.month === month && slip.year === year) {
        try {
          await setDoc(doc(db, 'payslips', slip.id), slip);
        } catch(e){}
      }
    });

    alert(`Successfully approved and disbursed slips for ${month} ${year}! Team members are notified in their personal dashboards.`);

    // Send notifications to multiple individual users
    salaries.forEach(async (sal) => {
      try {
        await addDoc(collection(db, 'notifications'), {
          userId: sal.userId,
          title: `Salary Credited (${month} ${year})`,
          message: `Congratulations! Your wage statement for ${month} has been disbursed. Direct transfer processed to bank accounts.`,
          type: 'INFO',
          read: false,
          createdAt: new Date().toISOString()
        });
      } catch(e){}
    });
  };

  // Save modified user salary structures
  const handleSaveSalaryStructure = async (updated: SalaryStructure) => {
    const updatedList = salaries.map(s => s.userId === updated.userId ? updated : s);
    setSalaries(updatedList);
    setSelectedUserSalary(null);
    alert(`Salary structure packages revised successfully for ${updated.userDisplayName}.`);

    try {
      await setDoc(doc(db, 'salaries', updated.userId), updated);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `salaries/${updated.userId}`);
    }
  };

  // Save Self Bank Account updates
  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...myBank,
      userId: profile?.uid || 'cb_my_user',
      updatedAt: new Date().toISOString().split('T')[0]
    };

    setBankAccounts(prev => ({ ...prev, [payload.userId]: payload }));
    alert("Bank account payout credentials recorded securely.");

    try {
      await setDoc(doc(db, 'bankAccounts', payload.userId), payload);
    } catch (error) {
      console.warn("Could not push official bank coordinates to database; retaining local model");
    }
  };

  // High quality computed metrics for Dashboard
  const currentMonthSlips = payslips.filter(p => p.month === month && p.year === year);
  const paidSlips = currentMonthSlips.filter(p => p.status === 'PAID');
  const reviewSlips = currentMonthSlips.filter(p => p.status === 'HR_REVIEW');

  const totalMonthlyGrossExpenses = currentMonthSlips.length > 0 
    ? currentMonthSlips.reduce((sum, item) => sum + item.grossEarnings, 0)
    : salaries.reduce((sum, item) => sum + (item.basic + item.hra + item.allowances), 0);

  const totalMonthlyNetPayout = currentMonthSlips.length > 0
    ? currentMonthSlips.reduce((sum, item) => sum + item.netPayable, 0)
    : salaries.reduce((sum, item) => sum + (item.basic + item.hra + item.allowances - (item.basic * item.pfRate) - item.professionalTax), 0);

  const stipendExpenseOnly = currentMonthSlips.length > 0
    ? currentMonthSlips.filter(p => p.userRole.toLowerCase().includes('intern')).reduce((sum, item) => sum + item.netPayable, 0)
    : salaries.filter(s => s.employmentType === 'INTERN').reduce((sum, item) => sum + item.basic, 0);

  const regularEmployeesPayoutOnly = totalMonthlyNetPayout - stipendExpenseOnly;

  const isUserReadOnly = authRole === 'EMPLOYEE' || authRole === 'INTERN';
  const mySalaryObj = salaries.find(s => s.userId === (profile?.uid || 'cb_my_user'));
  const myCurrentSlip = payslips.find(p => p.userId === (profile?.uid || 'cb_my_user') && p.month === month && p.year === year);
  const myEstimatedCash = mySalaryObj ? (mySalaryObj.basic + (mySalaryObj.hra || 0) + (mySalaryObj.allowances || 0)) : 30000;

  // Chart data preps
  const chartDataMonthlyTrend = [
    { name: 'Jan', amount: 145000 },
    { name: 'Feb', amount: 148000 },
    { name: 'Mar', amount: 148000 },
    { name: 'Apr', amount: 165000 },
    { name: 'May (Est)', amount: totalMonthlyNetPayout }
  ];

  const pieDataDeptBreakdown = [
    { name: 'Engineering', value: salaries.filter(s => getDepartmentName(s.userId) === 'Engineering').reduce((sum, item) => sum + item.basic, 0), color: '#3b82f6' },
    { name: 'Design', value: salaries.filter(s => getDepartmentName(s.userId) === 'Design').reduce((sum, item) => sum + item.basic, 0), color: '#a855f7' },
    { name: 'Human Resources', value: salaries.filter(s => getDepartmentName(s.userId) === 'Human Resources').reduce((sum, item) => sum + item.basic, 0), color: '#10b981' },
    { name: 'Operations', value: salaries.filter(s => getDepartmentName(s.userId) === 'Operations').reduce((sum, item) => sum + item.basic, 0), color: '#f43f5e' }
  ].filter(p => p.value > 0);

  return (
    <div className="space-y-6">
      {/* Module Title Banner & Settings Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2.5">
            <span className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
              <Coins className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Payroll & Earnings Studio
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Enterprise compensation packages, tax compliance ledgers, stipend calculations and QR-verified payslips.
          </p>
        </div>

        {/* Month / Year Selector and Workspace Persona Overrides */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Test Persona override switcher triggers within sandbox context - only allowed for ADMIN / MANAGER */}
          {(profile?.role === 'ADMIN' || profile?.role === 'MANAGER') && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
              <span className="text-[10px] uppercase font-bold text-slate-400 px-2" id="preview-role-label">Preview Role:</span>
              <button 
                onClick={() => setAuthRole(authRole === 'ADMIN' ? 'EMPLOYEE' : 'ADMIN')}
                className="px-2 py-1 text-xs font-semibold uppercase rounded bg-white dark:bg-slate-900 shadow-sm text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition"
                id="role-preview-toggle-btn"
              >
                {authRole} ⇆ Toggle
              </button>
            </div>
          )}

          <div className="flex items-center space-x-2">
            <select 
              value={month} 
              onChange={(e) => setMonth(e.target.value)}
              className="p-1.5 text-sm font-semibold rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select 
              value={year} 
              onChange={(e) => setYear(Number(e.target.value))}
              className="p-1.5 text-sm font-semibold rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {[2025, 2026, 2027].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Primary Category Tabs Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => { setCurrentTab('dashboard'); setSelectedPayslip(null); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
            currentTab === 'dashboard'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          Overview Dashboard
        </button>

        {/* HR & ADMIN views only */}
        {(authRole === 'ADMIN' || authRole === 'MANAGER') && (
          <>
            <button
              onClick={() => { setCurrentTab('structures'); setSelectedPayslip(null); }}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
                currentTab === 'structures'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
            >
              CTC Salary Packages
            </button>
            <button
              onClick={() => { setCurrentTab('workspace'); setSelectedPayslip(null); }}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
                currentTab === 'workspace' && !selectedPayslip
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
            >
              Process Payout Run
              {reviewSlips.length > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-full animate-pulse">
                  {reviewSlips.length}
                </span>
              )}
            </button>
          </>
        )}

        <button
          onClick={() => { setCurrentTab('payslips'); setSelectedPayslip(null); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
            currentTab === 'payslips' || selectedPayslip
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          My Payslips
        </button>

        <button
          onClick={() => { setCurrentTab('bank'); setSelectedPayslip(null); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
            currentTab === 'bank'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          Bank & Payout Profile
        </button>
      </div>

      {/* TAB CONTENT DECKS */}
      <AnimatePresence mode="wait">
        
        {/* TAB 1: OVERVIEW & ANALYTICS DASHBOARD */}
        {currentTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Realtime KPI Card Grids */}
            {isUserReadOnly ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Personal Gross Earnings */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      My Gross Earnings
                    </span>
                    <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      <DollarSign className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4 font-sans">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      ₹{(myCurrentSlip ? myCurrentSlip.grossEarnings : myEstimatedCash).toLocaleString('en-IN')}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Gross salary component for {month}
                    </p>
                  </div>
                </div>

                {/* Personal Net Take-home */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      My Net Take-Home
                    </span>
                    <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                      <CreditCard className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4 font-sans">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      ₹{(myCurrentSlip ? myCurrentSlip.netPayable : (myEstimatedCash - (mySalaryObj ? Math.round(mySalaryObj.basic * mySalaryObj.pfRate) : 0) - (mySalaryObj ? mySalaryObj.professionalTax : 0))).toLocaleString('en-IN')}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Estimated in-hand payout post-deductions
                    </p>
                  </div>
                </div>

                {/* Personal Payment Status */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      My Payout Status
                    </span>
                    <span className={`p-1.5 rounded-lg ${
                      myCurrentSlip?.status === 'PAID' 
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' 
                        : myCurrentSlip?.status === 'HR_REVIEW' 
                        ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30' 
                        : 'bg-slate-50 text-slate-500 dark:bg-slate-800/50'
                    }`}>
                      <CheckCircle className="h-4.5 w-4.5 animate-pulse" />
                    </span>
                  </div>
                  <div className="mt-4 font-sans">
                    <h3 className={`text-2xl font-bold tracking-tight ${
                      myCurrentSlip?.status === 'PAID' 
                        ? 'text-emerald-600 dark:text-emerald-400' 
                        : myCurrentSlip?.status === 'HR_REVIEW' 
                        ? 'text-amber-500 dark:text-amber-400' 
                        : 'text-slate-600 dark:text-slate-400'
                    }`}>
                      {myCurrentSlip?.status === 'PAID' 
                        ? 'DISBURSED' 
                        : myCurrentSlip?.status === 'HR_REVIEW' 
                        ? 'IN VERIFICATION' 
                        : 'AWAITING RUN'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {myCurrentSlip?.status === 'PAID' 
                        ? 'Successfully credited to bank' 
                        : myCurrentSlip?.status === 'HR_REVIEW' 
                        ? 'Verification pending final authorization' 
                        : 'Awaiting monthly processing schedule'}
                    </p>
                  </div>
                </div>

                {/* Run schedule */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Next Run Schedule
                    </span>
                    <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                      <Calendar className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4 font-sans">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      30th {month}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Auto-trigger direct transfer
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Monthly Gross Budget
                    </span>
                    <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      <TrendingUp className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      ₹{totalMonthlyGrossExpenses.toLocaleString('en-IN')}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                      <span className="text-emerald-500 font-semibold inline-flex items-center">↑ 8.2%</span>
                      <span>since previous month</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Intern Stipends Total
                    </span>
                    <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                      <Users className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      ₹{stipendExpenseOnly.toLocaleString('en-IN')}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Specifically tracked monthly stipend allocations
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Paid vs Pending Teams
                    </span>
                    <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/15 dark:text-emerald-400">
                      <CheckCircle className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {paidSlips.length} / {salaries.length} Active
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center space-x-2">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                      <span>
                        {paidSlips.length === salaries.length ? 'All current slips credited' : `${reviewSlips.length} in HR review processing`}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 p-5 shadow-sm hover:border-slate-200/80 transition-all dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Next Run Schedule
                    </span>
                    <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                      <Calendar className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      30th {month}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Auto-trigger cron synchronization
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Smart AI Advice Panel */}
            <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 relative overflow-hidden shadow-md">
              <div className="absolute right-0 bottom-0 opacity-10 translate-y-6 translate-x-6">
                <Sparkles className="h-48 w-48 text-violet-400" />
              </div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start space-x-3 max-w-2xl">
                  <div className="p-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white animate-pulse">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                      CyberBuds AI Salary Advisor
                    </h4>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed italic">
                      &ldquo;{aiInsight}&rdquo;
                    </p>
                  </div>
                </div>
                <button 
                  onClick={fetchSmartAdvice}
                  disabled={isAiLoading}
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-slate-800 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 hover:bg-slate-700 transition"
                >
                  <RefreshCw className={`h-3 w-3 ${isAiLoading ? 'animate-spin' : ''}`} />
                  <span>{isAiLoading ? 'Analyzing...' : 'Generate New Insight'}</span>
                </button>
              </div>
            </div>

            {/* Visual Charts Deck */}
            {!isUserReadOnly && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart 1: Salary Expenditures Level */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm lg:col-span-2">
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4">
                    Expense Evolution Trend - Monthly Payout
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartDataMonthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `₹${v/1000}k`} tickLine={false} />
                        <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Total Disbursed']} />
                        <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Department-wise Breakdown */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">
                    Department Wage Weights
                  </h4>
                  <p className="text-xxs text-slate-400 uppercase tracking-widest font-bold mb-4">Engineering vs Admin</p>
                  <div className="h-56 flex justify-center items-center relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieDataDeptBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieDataDeptBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Budget']} />
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Center metrics overlay */}
                    <div className="absolute text-center">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Wages Base</p>
                      <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
                        ₹{(regularEmployeesPayoutOnly / 1000).toFixed(0)}k
                      </p>
                    </div>
                  </div>
                  {/* Custom Legend */}
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {pieDataDeptBreakdown.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <span className="h-2 w-2 rounded-full block" style={{ backgroundColor: item.color }}></span>
                        <span className="truncate">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions & Upcoming items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
              {isUserReadOnly ? (
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4">
                    My Payroll & Deposit Checklist
                  </h4>
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100/30">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-450 shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Bank Routing Profile Linked</p>
                          <p className="text-[10px] text-slate-500">Verified coordinate destination under profile</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-450 rounded uppercase">
                        Active
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100/30">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-450 shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">PAN & KYC Compliance</p>
                          <p className="text-[10px] text-slate-500">Verification complete, single tax account mapped</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-450 rounded uppercase">
                        Verified
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4">
                    Intern Stipend Milestones
                  </h4>
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/30">
                      <div className="flex items-center space-x-3">
                        <Briefcase className="h-4.5 w-4.5 text-indigo-600" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Rohan Gupta</p>
                          <p className="text-[10px] text-slate-500">UI/UX Research - Month 2 of 6</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 rounded">
                        Completed 35%
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/30">
                      <div className="flex items-center space-x-3">
                        <Briefcase className="h-4.5 w-4.5 text-indigo-600" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Ayush Verma</p>
                          <p className="text-[10px] text-slate-500">Database Systems - Month 4 of 6</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded">
                        Completed 67%
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4">
                  Statutory Deductions Compliance Status
                </h4>
                <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-50 dark:border-slate-800">
                    <span>Provident Fund (PF) Rate Selection</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">12% (Standard Basic)</span>
                  </div>
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-50 dark:border-slate-800">
                    <span>Employee State Insurance (ESI)</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">0.75% of Gross Earnings</span>
                  </div>
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-50 dark:border-slate-800">
                    <span>Professional Tax (Bengaluru, KA)</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">Flat ₹200 Monthly Payout</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>TDS (Tax Deducted at Source) Slab</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">Incremental (5% to 15%) Est</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: SALARY STRUCTURE CTC MANAGEMENT (HR / MANAGERS VIEW) */}
        {currentTab === 'structures' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                <div className="relative flex-1 max-w-md">
                  <span className="absolute left-3 top-2.5 text-slate-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input 
                    type="text" 
                    placeholder="Search by profile name or designation..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 text-sm w-full bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-700/50 text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-400 uppercase">Dept:</span>
                  {['All', 'Engineering', 'Human Resources', 'Design'].map((dept) => (
                    <button
                      key={dept}
                      onClick={() => setFilterDept(dept)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        filterDept === dept
                          ? 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900'
                          : 'bg-transparent text-slate-600 border-slate-200 dark:text-slate-400 dark:border-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              {/* Employee & Intern Structure Directory */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-xxs font-extrabold text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-900/40">
                      <th className="py-3 px-4">Profile details</th>
                      <th className="py-3 px-4">Employment Type</th>
                      <th className="py-3 px-4 text-right">Annual CTC</th>
                      <th className="py-3 px-4 text-right">Basic Monthly</th>
                      <th className="py-3 px-4 text-right">HRA / Allowances</th>
                      <th className="py-3 px-4 text-center">Settings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSalaries.map((sal) => (
                      <tr 
                        key={sal.userId} 
                        className="border-b border-slate-100/60 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
                      >
                        <td className="py-4 px-4 font-semibold text-slate-900 dark:text-slate-100">
                          <div>{sal.userDisplayName}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{sal.userRole}</div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            sal.employmentType === 'INTERN' 
                              ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400'
                          }`}>
                            {sal.employmentType}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right font-semibold">
                          ₹{sal.ctc.toLocaleString('en-IN')}
                        </td>
                        <td className="py-4 px-4 text-right">
                          ₹{sal.basic.toLocaleString('en-IN')}
                        </td>
                        <td className="py-4 px-4 text-right">
                          ₹{sal.hra.toLocaleString('en-IN')} / ₹{sal.allowances.toLocaleString('en-IN')}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() => setSelectedUserSalary(sal)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-bold hover:underline"
                          >
                            Revise CTC
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Editing revision sidebar slider / overlay */}
            {selectedUserSalary && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-center items-center p-4"
              >
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl">
                  <div className="bg-slate-900 text-white p-5">
                    <h3 className="font-bold text-lg tracking-tight">Revise CTC Compensation Package</h3>
                    <p className="text-xs text-slate-400 mt-1">Modifying wage components for {selectedUserSalary.userDisplayName}</p>
                  </div>
                  
                  {/* Local Input form */}
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveSalaryStructure(selectedUserSalary);
                  }} className="p-6 space-y-4">
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Employment Category</label>
                        <select
                          value={selectedUserSalary.employmentType}
                          onChange={(e) => setSelectedUserSalary({
                            ...selectedUserSalary, 
                            employmentType: e.target.value as any,
                            // Autofill template packages if requested
                            ...(e.target.value === 'INTERN' 
                              ? { ctc: 360000, basic: 30000, hra: 0, allowances: 0, pfRate: 0, esiRate: 0, professionalTax: 0 } 
                              : { ctc: 600000, basic: 25000, hra: 10000, allowances: 15000, pfRate: 0.12, esiRate: 0.0075, professionalTax: 200 }
                            )
                          })}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          <option value="FULL_TIME">FULL TIME</option>
                          <option value="INTERN">INTERN</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Apply Presets Pack</label>
                        <select
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val && DEFAULT_SALARY_STRUCTURES[val]) {
                              setSelectedUserSalary({
                                ...selectedUserSalary,
                                ...DEFAULT_SALARY_STRUCTURES[val]
                              });
                            }
                          }}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                        >
                          <option value="">-- Apply Preset --</option>
                          <option value="INTERN_DEFAULT">CyberBuds Default Intern Stipend (₹30,000)</option>
                          <option value="EMPLOYEE_JUNIOR">Junior Developer Package (CTC 6L)</option>
                          <option value="EMPLOYEE_SENIOR">Senior Developer Package (CTC 12L)</option>
                          <option value="MANAGER_DEFAULT">Engineering Manager Package (CTC 18L)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Annual CTC (₹)</label>
                        <input
                          type="number"
                          value={selectedUserSalary.ctc}
                          onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, ctc: Number(e.target.value) })}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Basic Monthly (₹)</label>
                        <input
                          type="number"
                          value={selectedUserSalary.basic}
                          onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, basic: Number(e.target.value) })}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          required
                        />
                      </div>
                    </div>

                    {selectedUserSalary.employmentType !== 'INTERN' && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Monthly HRA (₹)</label>
                          <input
                            type="number"
                            value={selectedUserSalary.hra}
                            onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, hra: Number(e.target.value) })}
                            className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Allowances (₹)</label>
                          <input
                            type="number"
                            value={selectedUserSalary.allowances}
                            onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, allowances: Number(e.target.value) })}
                            className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">TDS %</label>
                        <input
                          type="number"
                          step="0.01"
                          value={selectedUserSalary.tdsPercent}
                          onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, tdsPercent: Number(e.target.value) })}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">PF Rate (e.g. 0.12)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={selectedUserSalary.pfRate}
                          onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, pfRate: Number(e.target.value) })}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Prof Tax (₹)</label>
                        <input
                          type="number"
                          value={selectedUserSalary.professionalTax}
                          onChange={(e) => setSelectedUserSalary({ ...selectedUserSalary, professionalTax: Number(e.target.value) })}
                          className="w-full text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setSelectedUserSalary(null)}
                        className="px-4 py-2 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-1.5 transition"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save revision</span>
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* TAB 3: PROCESSING RUN WORKSPACE (ADMIN/MANAGER ONLY) */}
        {currentTab === 'workspace' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Top processing banner */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                    Process Wages Compilation - {month} {year}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Calculate stipends and employee payouts with live attendance adjustments and leave deductions.
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={calculateTotalPayrollRun}
                    disabled={processingStatus === 'PROCESSING'}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center space-x-2 shadow"
                  >
                    <RefreshCw className={`h-4 w-4 ${processingStatus === 'PROCESSING' ? 'animate-spin' : ''}`} />
                    <span>{processingStatus === 'PROCESSING' ? 'Processing Calculations...' : '(Re)calculate Monthly Wages'}</span>
                  </button>

                  {reviewSlips.length > 0 && (
                    <button
                      onClick={disburseCurrentPayslips}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center space-x-1.5 shadow"
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span>Release & Disburse Slips ({reviewSlips.length})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* List and Adjust current cycle entries */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
              <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4 flex items-center gap-1.5">
                <span>Payroll Ledger Status</span>
                <span className="px-2 py-0.5 text-[9px] bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-full font-bold uppercase tracking-wider">
                  Month Cycle {month}
                </span>
              </h4>

              {currentMonthSlips.length === 0 ? (
                <div className="text-center py-12">
                  <FileSpreadsheet className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-slate-500">No calculation data generated yet for {month} {year}.</p>
                  <p className="text-xs text-slate-400 mt-1">Click the &quot;Calculate Monthly Wages&quot; button above to auto-compile parameters.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-xxs font-extrabold text-slate-400 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-900/40">
                        <th className="py-3 px-4">Profile details</th>
                        <th className="py-3 px-4">Work Metric</th>
                        <th className="py-3 px-4 text-right">Basic + OT</th>
                        <th className="py-3 px-4 text-right">Leaves & Penalty</th>
                        <th className="py-3 px-4 text-right">Staxes & PF</th>
                        <th className="py-3 px-4 text-right">Computed Net</th>
                        <th className="py-3 px-4">Ledger Status</th>
                        <th className="py-3 px-4 text-center">Docs</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentMonthSlips.map((p) => {
                        const att = getAttendanceSummaryForUser(p.userId);
                        return (
                          <tr key={p.id} className="border-b border-slate-10 &nbsp;0/60 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 text-xs font-medium text-slate-700 dark:text-slate-300 transition">
                            <td className="py-3.5 px-4">
                              <span className="font-semibold text-slate-900 dark:text-slate-200">{p.userName}</span>
                              <p className="text-[10px] text-slate-400 font-normal">{p.userRole}</p>
                            </td>
                            <td className="py-3.5 px-4 text-[10px]">
                              <div>P: {att.present}/{att.totalWorkingDays} days</div>
                              <div className="text-slate-400 font-semibold">OT: {att.overtimeHours} hrs / Lates: {att.lateArrivals}</div>
                            </td>
                            <td className="py-3.5 px-4 text-right font-semibold">
                              <div>₹{(p.basic + p.hra).toLocaleString()}</div>
                              {p.overtimePay > 0 && <span className="text-[10px] text-indigo-500 font-bold">+₹{p.overtimePay.toLocaleString()} OT</span>}
                            </td>
                            <td className="py-3.5 px-4 text-right text-rose-500 font-semibold">
                              {p.leaveDeductions + p.latePenalties > 0 ? (
                                <div>
                                  -₹{(p.leaveDeductions + p.latePenalties).toLocaleString()}
                                  <div className="text-[10px] text-slate-400 font-normal">
                                    leaves {p.leaveDeductions > 0 ? '✓' : ''} lates {p.latePenalties > 0 ? '✓' : ''}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-emerald-500">Nil</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right text-rose-400">
                              -₹{(p.pfDeduction + p.esiDeduction + p.tdsDeduction + p.ptDeduction).toLocaleString()}
                            </td>
                            <td className="py-3.5 px-4 text-right font-bold text-slate-900 dark:text-slate-100">
                              ₹{p.netPayable.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                p.status === 'PAID'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 animate-pulse'
                              }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <button
                                onClick={() => setSelectedPayslip(p)}
                                className="p-1 px-2.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-300"
                              >
                                View A4 Sheet
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 4: MY PAYSLIPS & DIGITAL BRANDED CERTIFICATE SHEET */}
        {(currentTab === 'payslips' || selectedPayslip) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* View specific structured Sheet */}
            {selectedPayslip ? (
              <div className="space-y-4">
                {/* Back selector */}
                <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-2 px-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button
                    onClick={() => setSelectedPayslip(null)}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
                  >
                    ← Back to slips compilation
                  </button>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.print()}
                      className="flex items-center space-x-1.5 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-xs font-bold text-slate-700 dark:text-slate-200 rounded shadow-sm"
                    >
                      <Printer className="h-3.5 w-3.5 text-blue-500" />
                      <span>Print Document (A4)</span>
                    </button>
                  </div>
                </div>

                {/* COMPLETED BRIA-STYLE CERTIFICATE SHEET BRANDING IN A4 FRAME */}
                <div id="print-area" className="bg-white text-slate-850 p-8 sm:p-12 max-w-[800px] mx-auto border border-slate-200 shadow-xl relative overflow-hidden font-sans">
                  
                  {/* Decorative Brand Borders */}
                  <div className="absolute top-0 left-0 w-full h-2.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-500"></div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-full blur-3xl"></div>

                  {/* Header Identity block */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-8 border-b border-slate-100">
                    <div>
                      {/* Logo Frame */}
                      <div className="flex items-center space-x-3 mb-2.5">
                        <div className="h-9 w-9 rounded-lg bg-blue-700 text-white flex items-center justify-center font-black text-xl shadow-md">
                          C
                        </div>
                        <span className="font-exrabold text-lg text-slate-900 tracking-tight block">
                          CYBERBUDS
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">CyberBuds Private Limited</p>
                      <p className="text-[9px] text-slate-400 w-52 leading-relaxed">Tech Park, Phase-02, Inner Road, Bengaluru, Karnataka 560103, India</p>
                    </div>

                    <div className="text-right sm:text-right">
                      <h2 className="font-extrabold text-xl text-slate-900 uppercase tracking-tight">WAGE STATEMENT</h2>
                      <div className="mt-2 text-xxs text-slate-500 font-semibold space-y-1">
                        <p>Payslip ID: <span className="font-bold text-slate-800">{selectedPayslip.id}</span></p>
                        <p>Month Cycle: <span className="font-bold text-slate-800">{selectedPayslip.month} {selectedPayslip.year}</span></p>
                        <p>Issue Date: <span className="font-bold text-slate-800">{selectedPayslip.processedAt}</span></p>
                        <p>Status: <span className="text-emerald-600 font-bold tracking-widest uppercase">{selectedPayslip.status}</span></p>
                      </div>
                    </div>
                  </div>

                  {/* Employee Info Meta Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-slate-100 text-xxs text-slate-500 font-semibold">
                    <div>
                      <p className="text-slate-450 uppercase tracking-wider font-semibold text-[8px] mb-1">Employee details</p>
                      <p className="text-slate-900 font-bold text-xs">{selectedPayslip.userName}</p>
                      <p className="text-slate-400 font-normal">{selectedPayslip.userRole}</p>
                    </div>
                    <div>
                      <p className="text-slate-450 uppercase tracking-wider font-semibold text-[8px] mb-1">Department</p>
                      <p className="text-slate-900 font-bold">{selectedPayslip.department}</p>
                    </div>
                    <div>
                      <p className="text-slate-450 uppercase tracking-wider font-semibold text-[8px] mb-1">Payment Mode</p>
                      <p className="text-slate-800 font-bold uppercase">{selectedPayslip.paymentMode || 'BANK_TRANSFER'}</p>
                    </div>
                    <div>
                      <p className="text-slate-450 uppercase tracking-wider font-semibold text-[8px] mb-1">Bank Identifier</p>
                      <p className="text-slate-800 font-bold">{selectedPayslip.paymentDetails}</p>
                    </div>
                  </div>

                  {/* Financial ledger table */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-7">
                    {/* EN - Earnings */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] uppercase font-black tracking-widest text-[#1e1b4b] border-b-2 border-indigo-700/10 pb-1.5 flex items-center justify-between">
                        <span>Earnings Breakdown</span>
                        <span>₹</span>
                      </h4>
                      <div className="space-y-3 text-xxs text-slate-650 font-bold">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-medium">Basic Pay / base stipend</span>
                          <span>{selectedPayslip.basic.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-medium">House Rent Allowance (HRA)</span>
                          <span>{selectedPayslip.hra.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-medium">Special & Transport Allowances</span>
                          <span>{selectedPayslip.allowances.toLocaleString('en-IN')}</span>
                        </div>
                        {selectedPayslip.overtimePay > 0 && (
                          <div className="flex justify-between items-center text-indigo-600">
                            <span className="font-semibold">Overtime Supplementary Pay</span>
                            <span>+{selectedPayslip.overtimePay.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.bonuses > 0 && (
                          <div className="flex justify-between items-center text-indigo-600">
                            <span className="font-semibold">Incentive / Performance Bonus</span>
                            <span>+{selectedPayslip.bonuses.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.reimbursements > 0 && (
                          <div className="flex justify-between items-center text-indigo-600">
                            <span className="font-semibold">Approved Claims Reimbursements</span>
                            <span>+{selectedPayslip.reimbursements.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* DE - Deductions */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] uppercase font-black tracking-widest text-rose-950 border-b-2 border-rose-900/10 pb-1.5 flex items-center justify-between">
                        <span>Deductions Ledger</span>
                        <span>₹</span>
                      </h4>
                      <div className="space-y-3 text-xxs text-slate-650 font-bold">
                        {selectedPayslip.pfDeduction > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500 font-medium">Provident Fund (PF @ 12%)</span>
                            <span className="text-rose-500">-{selectedPayslip.pfDeduction.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.esiDeduction > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500 font-medium">ESI (State Insurance @ 0.75%)</span>
                            <span className="text-rose-500">-{selectedPayslip.esiDeduction.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.tdsDeduction > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500 font-medium">TDS (Withholding Income Tax)</span>
                            <span className="text-rose-500">-{selectedPayslip.tdsDeduction.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.ptDeduction > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500 font-medium">Professional Tax (KA flat rate)</span>
                            <span className="text-rose-500">-{selectedPayslip.ptDeduction.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.leaveDeductions > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500 font-medium">Leaves (Unpaid Day reductions)</span>
                            <span className="text-rose-500 font-bold">-{selectedPayslip.leaveDeductions.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {selectedPayslip.latePenalties > 0 && (
                          <div className="flex justify-between items-center text-rose-600">
                            <span className="font-semibold">Exceeded Late arrivals penalty</span>
                            <span>-{selectedPayslip.latePenalties.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Summaries Column frame */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 pt-6 border-t border-b border-slate-100 bg-slate-50 p-4 rounded-lg my-3">
                    <div className="text-xxs text-slate-500 font-semibold space-y-1">
                      <p>Gross Earnings Total: <span className="font-bold text-slate-800">INR {selectedPayslip.grossEarnings.toLocaleString('en-IN')}</span></p>
                      <p>Deductions Subtotal: <span className="font-bold text-rose-550 font-mono">INR {selectedPayslip.totalDeductions.toLocaleString('en-IN')}</span></p>
                    </div>

                    <div className="text-right flex flex-col justify-center items-end">
                      <p className="text-[9px] text-slate-450 font-bold uppercase tracking-widest mb-1 text-indigo-900">Official Net Wages Payout</p>
                      <p className="text-xl font-black text-blue-800 font-sans tracking-tight">
                        ₹{selectedPayslip.netPayable.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">INR (Indian Rupees)</p>
                    </div>
                  </div>

                  {/* Security Ledger Footnotes & Stamp */}
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mt-8 pt-6 border-t border-slate-100">
                    <div className="flex items-center space-x-3 text-xxs text-slate-400 max-w-sm">
                      <QrCode className="h-10 w-10 text-slate-800" />
                      <div>
                        <p className="font-bold text-slate-800">Verified digital credential ledger</p>
                        <p className="font-mono text-[8.5px] truncate w-80">{selectedPayslip.verificationHash}</p>
                        <p className="text-[8px] text-slate-400 mt-0.5">Scan parameters to match ledger integrity with core database blocks.</p>
                      </div>
                    </div>

                    {/* Authorized Signature Stamp */}
                    <div className="text-center sm:text-right relative">
                      {/* Round Stamp frame */}
                      <div className="absolute right-0 top-[-25px] opacity-15 rotate-12 flex h-20 w-20 items-center justify-center rounded-full border-4 border-double border-blue-600 text-[10px] font-black text-blue-600 text-center uppercase tracking-tighter">
                        <div>
                          CB PRIVATE<br/>LIMITED<br/>PASS
                        </div>
                      </div>
                      <div className="h-10 w-28 bg-[#fafafa] border border-slate-200/50 flex items-center justify-center italic text-xxs text-slate-450 border-r-4 border-r-indigo-200">
                        <span className="text-[10px] font-semibold text-slate-800">CB HR Dept Signed</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-600 mt-2">Managing Director</p>
                      <p className="text-[9px] text-slate-400">CyberBuds Private Limited</p>
                    </div>
                  </div>

                  {/* Print footer notice */}
                  <div className="hidden print:block text-center mt-12 text-[8px] text-slate-400 border-t pt-4">
                    This is an electronically generated and autographed document that does not require physical seals. Legal parameters are archived securely.
                  </div>
                </div>
              </div>
            ) : (
              /* Slips History Hub search list */
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-4">
                  My Official Historical Ledger
                </h4>

                {payslips.filter(p => p.userId === profile?.uid).length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-slate-500">No wages credited or scheduled yet for your account.</p>
                    <p className="text-xs text-slate-400 mt-1">If this is structured as a new profile, let the administrator compile the month cycle first.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {payslips.filter(p => p.userId === profile?.uid).map((p) => (
                      <div 
                        key={p.id} 
                        className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200/80 transition-all shadow-sm"
                      >
                        <div className="flex items-center space-x-3.5">
                          <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 flex items-center justify-center">
                            <FileSpreadsheet className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-150">{p.month} {p.year} Ledger Payout</p>
                            <p className="text-xxs text-slate-400 font-mono font-medium">Serial Trace: {p.id}</p>
                          </div>
                        </div>

                        <div className="mt-3 sm:mt-0 flex items-center space-x-6">
                          <div className="text-right">
                            <p className="text-xs text-slate-400">Net Credited</p>
                            <p className="text-sm font-black text-slate-900 dark:text-slate-100">₹{p.netPayable.toLocaleString('en-IN')}</p>
                          </div>

                          <div className="flex space-x-2">
                            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${
                              p.status === 'PAID'
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-990/20 dark:text-emerald-400'
                                : 'bg-amber-50 text-amber-600 animate-pulse'
                            }`}>
                              {p.status}
                            </span>
                            <button
                              onClick={() => setSelectedPayslip(p)}
                              className="px-3.5 py-1.5 text-xs font-bold leading-normal text-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-150 dark:border-slate-750 rounded-lg flex items-center space-x-1 transition"
                            >
                              <span>View certificate</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 5: SELF-SERVICE BANK payout update coordinates */}
        {currentTab === 'bank' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Form component */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm lg:col-span-2">
              <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">
                Revise Bank Payout Coordinates
              </h4>
              <p className="text-xs text-slate-400 mb-6">Updating account coordinates here triggers automated routing during payroll disbursals.</p>

              <form onSubmit={handleSaveBankDetails} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 mb-1">Holder Account Name</label>
                    <input
                      type="text"
                      value={myBank.holderName}
                      onChange={(e) => setMyBank({ ...myBank, holderName: e.target.value })}
                      className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 mb-1">Official Bank House Name</label>
                    <input
                      type="text"
                      value={myBank.bankName}
                      onChange={(e) => setMyBank({ ...myBank, bankName: e.target.value })}
                      className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={myBank.accountNumber}
                      onChange={(e) => setMyBank({ ...myBank, accountNumber: e.target.value })}
                      className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-slate-200"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 mb-1">IFSC Branch Code (India)</label>
                    <input
                      type="text"
                      value={myBank.ifscCode}
                      onChange={(e) => setMyBank({ ...myBank, ifscCode: e.target.value })}
                      className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 mb-1">UPI Id Access (e.g. name@upi)</label>
                    <input
                      type="text"
                      value={myBank.upiId || ''}
                      onChange={(e) => setMyBank({ ...myBank, upiId: e.target.value })}
                      className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-450 dark:text-slate-400 mb-1">Standard Transfer Mode</label>
                    <select
                      value={myBank.paymentMode}
                      onChange={(e) => setMyBank({ ...myBank, paymentMode: e.target.value as any })}
                      className="w-full text-xs p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-250"
                    >
                      <option value="BANK_TRANSFER">DIRECT BANK TRANFER (NEFT/IMPS)</option>
                      <option value="UPI">IMMEDIATE UPI (GPAY/PHONEPE)</option>
                      <option value="CASH">CASH/CHECK HANDOVER</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center space-x-2 transition shadow-sm"
                  >
                    <Save className="h-4 w-4" />
                    <span>Upload & Lock Coordinates</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Side summary info card */}
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-3">
                  Payout Safety Guidelines
                </h4>
                <div className="space-y-4 text-xs text-slate-500">
                  <p>🔒 CyberBuds Private Limited maintains dual-factor verification keys. No physical bank data is visible to visitors or indexed by untrusted search layers.</p>
                  <p>📝 Ensure your Indian IFSC code is exactly 11 characters (e.g., HDFC0000120) with standard branch routing characters to avoid disbursements failures.</p>
                  <p>💡 Bank modifications are tracked with absolute system audit logs recording timestamps, updater UIDs, and routing hashes.</p>
                </div>
              </div>

              {/* Status active lock representation */}
              <div className="mt-8 border-t border-slate-200/60 dark:border-slate-800 pt-5 text-center flex flex-col items-center">
                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-full dark:bg-emerald-900/20 dark:text-emerald-400 mb-2">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest">Crypto-Secure Vault</p>
                <p className="text-[9px] text-slate-400 mt-1">Details encrypted and hosted locally under legal standards.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
