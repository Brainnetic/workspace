"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { Attendance, LeaveRequest } from '@/types/attendance.types';
import { collection, onSnapshot, addDoc, updateDoc, doc, query } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';
import { logActivityNotification } from '@/lib/activity';
import { 
  Check, 
  X, 
  CalendarMinus, 
  Clock, 
  LogOut, 
  LogIn, 
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';

export const AttendanceTable: React.FC = () => {
  const { profile, isDemo } = useAuth();
  
  // Local or loaded state
  const [logs, setLogs] = useState<Attendance[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [todayLog, setTodayLog] = useState<Attendance | null>(null);

  // Form states
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveType, setLeaveType] = useState<'SICK' | 'CASUAL' | 'ANNUAL' | 'UNPAID'>('CASUAL');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveMsg, setLeaveMsg] = useState('');

  // Initial Demo States fallbacks
  const demoActiveLogs: Attendance[] = [
    { id: 'att-1', userId: 'demo_employee', userName: 'John Doe', date: '2026-05-26', clockIn: '08:52:12', clockOut: '17:30:15', status: 'PRESENT' },
    { id: 'att-2', userId: 'demo_employee', userName: 'John Doe', date: '2026-05-25', clockIn: '08:44:02', clockOut: '17:15:30', status: 'PRESENT' },
    { id: 'att-3', userId: 'demo_intern', userName: 'Alex Mercer', date: '2026-05-26', clockIn: '09:12:44', clockOut: '17:00:10', status: 'LATE' },
  ];

  const demoActiveRequests: LeaveRequest[] = [
    { id: 'req-1', userId: 'demo_intern', userName: 'Alex Mercer', startDate: '2026-06-03', endDate: '2026-06-05', type: 'SICK', reason: 'Medical appointment procedure.', status: 'PENDING', createdAt: '2026-05-26' },
    { id: 'req-2', userId: 'demo_employee', userName: 'Emily Stone', startDate: '2026-06-10', endDate: '2026-06-11', type: 'CASUAL', reason: 'Family engagement gathering', status: 'APPROVED', createdAt: '2026-05-24' }
  ];

  useEffect(() => {
    // Check if clocked in today
    const storedClockState = localStorage.getItem('clock_in_state');
    const storedTodayLog = localStorage.getItem('today_log_state');
    if (storedClockState === 'true' && storedTodayLog) {
      try {
        setIsClockedIn(true);
        setTodayLog(JSON.parse(storedTodayLog));
      } catch (e) {
        setIsClockedIn(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!profile) return;

    if (isDemo) {
      const savedLogs = localStorage.getItem('attendance_logs');
      if (savedLogs) {
        try { setLogs(JSON.parse(savedLogs)); } catch (e) { setLogs(demoActiveLogs); }
      } else {
        setLogs(demoActiveLogs);
      }

      const savedReqs = localStorage.getItem('leave_requests');
      if (savedReqs) {
        try { setRequests(JSON.parse(savedReqs)); } catch (e) { setRequests(demoActiveRequests); }
      } else {
        setRequests(demoActiveRequests);
      }
      return;
    }

    try {
      // Stream logs
      const qLogs = query(collection(db, 'attendance'));
      const unsubLogs = onSnapshot(qLogs, (snapshot) => {
        const list: Attendance[] = [];
        snapshot.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as Attendance);
        });
        if (list.length === 0) setLogs(demoActiveLogs);
        else setLogs(list.sort((a,b) => b.date.localeCompare(a.date)));
      }, () => setLogs(demoActiveLogs));

      // Stream requests
      const qReqs = query(collection(db, 'leaveRequests'));
      const unsubReqs = onSnapshot(qReqs, (snapshot) => {
        const list: LeaveRequest[] = [];
        snapshot.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as LeaveRequest);
        });
        if (list.length === 0) setRequests(demoActiveRequests);
        else setRequests(list.sort((a,b) => b.createdAt.localeCompare(a.createdAt)));
      }, () => setRequests(demoActiveRequests));

      return () => {
        unsubLogs();
        unsubReqs();
      };
    } catch (e) {
      setLogs(demoActiveLogs);
      setRequests(demoActiveRequests);
    }
  }, [profile, isDemo]);

  const saveState = (updatedLogs?: Attendance[], updatedReqs?: LeaveRequest[]) => {
    if (updatedLogs) {
      setLogs(updatedLogs);
      if (isDemo) localStorage.setItem('attendance_logs', JSON.stringify(updatedLogs));
    }
    if (updatedReqs) {
      setRequests(updatedReqs);
      if (isDemo) localStorage.setItem('leave_requests', JSON.stringify(updatedReqs));
    }
  };

  const handleClockInOut = async () => {
    if (!profile) return;
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0];

    if (!isClockedIn) {
      // Clocking In
      // Status is presentation time-based (e.g. after 09:00 IS LATE)
      const hours = now.getHours();
      const attStatus = hours >= 9 ? 'LATE' : 'PRESENT';

      const logItem: Omit<Attendance, 'id'> = {
        userId: profile.uid,
        userName: profile.displayName || 'Demo Employee',
        date: currentDate,
        clockIn: currentTime,
        status: attStatus,
      };

      if (isDemo) {
        const created: Attendance = { ...logItem, id: `att_${Date.now()}` };
        const updated = [created, ...logs];
        saveState(updated);
        setTodayLog(created);
        localStorage.setItem('today_log_state', JSON.stringify(created));
        await logActivityNotification(
          'Employee Clock-In',
          `${logItem.userName} clocked in at ${logItem.clockIn} (Status: ${logItem.status}).`,
          'ATTENDANCE',
          'global',
          true
        );
      } else {
        const path = 'attendance';
        try {
          const docRef = await addDoc(collection(db, 'attendance'), logItem);
          const created = { ...logItem, id: docRef.id };
          setTodayLog(created);
          localStorage.setItem('today_log_state', JSON.stringify(created));
          await logActivityNotification(
            'Employee Clock-In',
            `${logItem.userName} clocked in at ${logItem.clockIn} (Status: ${logItem.status}).`,
            'ATTENDANCE',
            'global',
            false
          );
        } catch (e) {
          handleFirestoreError(e, OperationType.CREATE, path);
        }
      }

      setIsClockedIn(true);
      localStorage.setItem('clock_in_state', 'true');
    } else {
      // Clocking Out
      if (!todayLog) return;
      
      const updatedItem = { ...todayLog, clockOut: currentTime };
      const updatedList = logs.map(l => l.id === todayLog.id ? updatedItem : l);
      saveState(updatedList);

      if (isDemo) {
        await logActivityNotification(
          'Employee Clock-Out',
          `${updatedItem.userName} clocked out at ${updatedItem.clockOut}.`,
          'ATTENDANCE',
          'global',
          true
        );
      } else {
        const path = `attendance/${todayLog.id}`;
        try {
          await updateDoc(doc(db, 'attendance', todayLog.id), { clockOut: currentTime });
          await logActivityNotification(
            'Employee Clock-Out',
            `${updatedItem.userName} clocked out at ${updatedItem.clockOut}.`,
            'ATTENDANCE',
            'global',
            false
          );
        } catch (e) {
          handleFirestoreError(e, OperationType.UPDATE, path);
        }
      }

      setIsClockedIn(false);
      setTodayLog(null);
      localStorage.setItem('clock_in_state', 'false');
      localStorage.removeItem('today_log_state');
    }
  };

  const handleLeaveRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !leaveStart || !leaveEnd || !leaveReason.trim()) return;

    const newReq: Omit<LeaveRequest, 'id'> = {
      userId: profile.uid,
      userName: profile.displayName || 'Demo User',
      startDate: leaveStart,
      endDate: leaveEnd,
      type: leaveType,
      reason: leaveReason,
      status: 'PENDING',
      createdAt: new Date().toISOString().split('T')[0]
    };

    if (isDemo) {
      const created: LeaveRequest = { ...newReq, id: `req_${Date.now()}` };
      saveState(undefined, [created, ...requests]);
      await logActivityNotification(
        'Leave Request Submitted',
        `${newReq.userName} submitted a new leave request (${newReq.type}): from ${newReq.startDate} to ${newReq.endDate}.`,
        'ATTENDANCE',
        'global',
        true
      );
    } else {
      const path = 'leaveRequests';
      try {
        await addDoc(collection(db, 'leaveRequests'), newReq);
        await logActivityNotification(
          'Leave Request Submitted',
          `${newReq.userName} submitted a new leave request (${newReq.type}): from ${newReq.startDate} to ${newReq.endDate}.`,
          'ATTENDANCE',
          'global',
          false
        );
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, path);
      }
    }

    setLeaveReason('');
    setLeaveStart('');
    setLeaveEnd('');
    setLeaveMsg('Your Leave request has been submitted successfully.');
    setTimeout(() => setLeaveMsg(''), 4000);
  };

  const updateRequestStatus = async (id: string, newStatus: LeaveRequest['status']) => {
    const reqObj = requests.find(r => r.id === id);
    const updated = requests.map(r => r.id === id ? { ...r, status: newStatus, approvedBy: profile?.displayName || 'Admin' } : r);
    saveState(undefined, updated);

    if (reqObj) {
      if (isDemo) {
        await logActivityNotification(
          'Leave Request Update',
          `Your leave request from ${reqObj.startDate} to ${reqObj.endDate} was ${newStatus}.`,
          'ATTENDANCE',
          reqObj.userId,
          true
        );
      } else {
        const path = `leaveRequests/${id}`;
        try {
          await updateDoc(doc(db, 'leaveRequests', id), { 
            status: newStatus,
            approvedBy: profile?.displayName || 'Admin'
          });
          await logActivityNotification(
            'Leave Request Update',
            `Your leave request from ${reqObj.startDate} to ${reqObj.endDate} was ${newStatus}.`,
            'ATTENDANCE',
            reqObj.userId,
            false
          );
        } catch (e) {
          handleFirestoreError(e, OperationType.UPDATE, path);
        }
      }
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Attendance Log</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Submit daily stamps, record working timetables, and apply for corporate leaves.
          </p>
        </div>

        {/* Clock In / Out Controller Widget */}
        <button
          onClick={handleClockInOut}
          className={`flex items-center space-x-2 rounded-lg px-5 py-2.5 text-xs font-bold text-white transition shadow-sm ${
            isClockedIn 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {isClockedIn ? (
            <>
              <LogOut className="h-4 w-4" />
              <span>CLOCK OUT WORK</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              <span>CLOCK IN ACTIVE</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Attendance Table */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Monthly Roster Stamps</h4>
              <p className="text-xs text-slate-400">
                {profile.role === 'ADMIN' || profile.role === 'MANAGER' 
                  ? 'Chronological list of all team stamp registers' 
                  : 'Chronological list of your personal stamp registers'
                }
              </p>
            </div>
            <span className="flex items-center text-xs font-semibold text-teal-600">
              <FileSpreadsheet className="mr-1 h-4 w-4" /> Export CSV
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 dark:border-slate-800 uppercase font-bold tracking-wider">
                  <th className="py-3 px-2">Member</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Clock In</th>
                  <th className="py-3 px-2">Clock Out</th>
                  <th className="py-3 px-2">Roster status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 text-slate-700 dark:divide-slate-800/50 dark:text-slate-300">
                {(() => {
                  const isMod = profile.role === 'ADMIN' || profile.role === 'MANAGER';
                  const visibleLogs = logs.filter(l => isMod || l.userId === profile.uid);
                  
                  if (visibleLogs.length === 0) {
                    return (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-xs text-slate-400">No stamps found today</td>
                      </tr>
                    );
                  }

                  return visibleLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-2 font-semibold text-slate-900 dark:text-slate-100">{log.userName}</td>
                      <td className="py-3.5 px-2 font-mono">{log.date}</td>
                      <td className="py-3.5 px-2 font-mono text-emerald-600">{log.clockIn}</td>
                      <td className="py-3.5 px-2 font-mono text-slate-500">{log.clockOut || '--:--:--'}</td>
                      <td className="py-3.5 px-2">
                        <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          log.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                          log.status === 'LATE' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' :
                          'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>

        {/* Leave Request Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">Apply Leave Ticket</h4>
          <p className="text-xs text-slate-400 mb-4">Request Cas, Sick or annual compensation blocks</p>

          <form onSubmit={handleLeaveRequestSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Start date</label>
                <input
                  type="date"
                  required
                  value={leaveStart}
                  onChange={e => setLeaveStart(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">End date</label>
                <input
                  type="date"
                  required
                  value={leaveEnd}
                  onChange={e => setLeaveEnd(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Classification Leave</label>
              <select
                value={leaveType}
                onChange={e => setLeaveType(e.target.value as any)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="CASUAL">CASUAL TIME OFF</option>
                <option value="SICK">SICK COMPENSATIONAL</option>
                <option value="ANNUAL">ANNUAL PAID SHADOWS</option>
                <option value="UNPAID">UNPAID ABSENCE</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Reason / Justification</label>
              <textarea
                required
                rows={3}
                value={leaveReason}
                onChange={e => setLeaveReason(e.target.value)}
                placeholder="Give valid justification criteria for the approvers..."
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {leaveMsg && (
              <div className="rounded bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 dark:bg-teal-950/30 dark:text-teal-400">
                {leaveMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition"
            >
              Submit Ticket Request
            </button>
          </form>
        </div>
      </div>

      {/* Leave Board Queue for Approvals (Visible to Admin, Manager or personal to Employees) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">Team Leave Board Ticket Queue</h4>
        <p className="text-xs text-slate-400 mb-4">
          {profile.role === 'ADMIN' || profile.role === 'MANAGER' 
            ? 'Moderation dashboard review queue' 
            : 'Track status of your submitted leave tickets'
          }
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((req) => {
            const isPersonal = req.userId === profile.uid;
            const isModerator = profile.role === 'ADMIN' || profile.role === 'MANAGER';
            
            // Only show personal logs if employee/intern, or show everything if manager/admin
            if (!isPersonal && !isModerator) return null;

            return (
              <div key={req.id} className="rounded-lg border border-slate-100 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-900/30 hover:border-slate-200 dark:hover:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{req.userName}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400' :
                    req.status === 'REJECTED' ? 'bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-400' :
                    'bg-amber-50 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400'
                  }`}>
                    {req.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 font-mono">
                  <p>Type: <span className="font-bold text-slate-800 dark:text-slate-200">{req.type}</span></p>
                  <p>Spans: {req.startDate} to {req.endDate}</p>
                </div>

                <p className="mt-2.5 text-xs text-slate-500 italic dark:text-slate-400 leading-normal">
                  &quot;{req.reason}&quot;
                </p>

                {req.approvedBy && (
                  <p className="mt-2 text-[10px] text-slate-400 font-medium">Approved by: {req.approvedBy}</p>
                )}

                {/* Moderator Actions */}
                {isModerator && req.status === 'PENDING' && (
                  <div className="mt-4 flex space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => updateRequestStatus(req.id, 'APPROVED')}
                      className="flex-1 flex items-center justify-center space-x-1.5 rounded bg-emerald-600 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-700 transition"
                    >
                      <Check className="h-3 w-3" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => updateRequestStatus(req.id, 'REJECTED')}
                      className="flex-1 flex items-center justify-center space-x-1.5 rounded bg-red-600 py-1.5 text-[10px] font-bold text-white hover:bg-red-700 transition"
                    >
                      <X className="h-3 w-3" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
