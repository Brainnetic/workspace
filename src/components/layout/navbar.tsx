"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/context/theme-context';
import { useOrganization } from '@/context/organization-context';
import { UserRole } from '@/types/user.types';
import { 
  Bell, 
  Sun, 
  Moon, 
  LogOut, 
  User, 
  Clock, 
  ShieldAlert,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { AppNotification } from '@/types/notification.types';

export const Navbar: React.FC = () => {
  const { profile, signOutUser, updateProfileRole, isDemo } = useAuth();
  const { orgData } = useOrganization();
  const { theme, toggleTheme } = useTheme();
  const [currentTime, setCurrentTime] = useState('');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Listen to active notifications
  useEffect(() => {
    if (!profile) return;
    
    // Default initial alerts
    const initialAlerts: AppNotification[] = [
      {
        id: 'init-1',
        title: 'New Policy Enrolled',
        message: 'All interns must complete the mandatory Cybersecurity module by Friday.',
        type: 'TRAINING',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'init-2',
        title: 'Q2 Performance Report',
        message: 'Managers can generate exportable PDF and CSV task reviews under reports.',
        type: 'ANNOUNCEMENT',
        read: false,
        createdAt: new Date().toISOString()
      }
    ];

    if (isDemo) {
      const loadDemoNotifications = () => {
        const stored = localStorage.getItem('local_notifications');
        if (stored) {
          try {
            setNotifications(JSON.parse(stored));
          } catch (e) {
            setNotifications(initialAlerts);
          }
        } else {
          setNotifications(initialAlerts);
          localStorage.setItem('local_notifications', JSON.stringify(initialAlerts));
        }
      };

      loadDemoNotifications();

      const handleUpdate = () => {
        loadDemoNotifications();
      };

      window.addEventListener('storage_notifications_updated', handleUpdate);
      return () => {
        window.removeEventListener('storage_notifications_updated', handleUpdate);
      };
    }

    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', 'in', [profile.uid, 'global'])
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: AppNotification[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as AppNotification);
        });
        
        // If empty, use initial fallbacks
        if (list.length === 0) {
          setNotifications(initialAlerts);
        } else {
          setNotifications(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        }
      }, () => {
        setNotifications(initialAlerts);
      });

      return () => unsubscribe();
    } catch (e) {
      setNotifications(initialAlerts);
    }
  }, [profile, isDemo]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (isDemo) {
      try {
        const stored = localStorage.getItem('local_notifications');
        if (stored) {
          const list: AppNotification[] = JSON.parse(stored);
          const updated = list.map(n => n.id === id ? { ...n, read: true } : n);
          localStorage.setItem('local_notifications', JSON.stringify(updated));
        }
      } catch (e) {
        console.error("Failed to mark read in local storage", e);
      }
    } else if (profile) {
      try {
        await updateDoc(doc(db, 'notifications', id), { read: true });
      } catch (e) {
        console.error("Failed to mark read in db", e);
      }
    }
  };

  if (!profile) return null;

  const roleColors: Record<UserRole, string> = {
    ADMIN: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900',
    MANAGER: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
    EMPLOYEE: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900',
    INTERN: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/30 dark:text-teal-400 dark:border-teal-900',
  };

  return (
    <nav className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center space-x-4">
        {orgData.branding.logoUrl && (
          <img src={orgData.branding.logoUrl} alt="Logo" className="h-7 w-7 object-contain rounded-md" />
        )}
        <h1 className="text-sm font-black tracking-tight text-slate-800 dark:text-slate-100 hidden md:block uppercase">
          {orgData.companyName || "CyberBuds"} Workspace
        </h1>
        <div className="flex items-center space-x-2 rounded-full bg-slate-100 px-3 py-1 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          <Clock className="h-3 w-3 animate-pulse text-blue-500" />
          <span>{currentTime || 'Clock active'}</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Role Badge */}
        <div className={`flex items-center rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${roleColors[profile.role]}`}>
          <span>{profile.role}</span>
        </div>

        {/* Theme Button */}
        <button
          onClick={toggleTheme}
          className="rounded-full p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? <Moon className="h-5.5 w-5.5" /> : <Sun className="h-5.5 w-5.5" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-full p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Bell className="h-5.5 w-5.5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-blue-500"></span>
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-lg bg-white shadow-xl ring-1 ring-black ring-opacity-5 dark:bg-slate-800 z-50 overflow-hidden border border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">Alert Center</span>
                {unreadCount > 0 && (
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800 dark:bg-blue-900/40 dark:text-blue-400">
                    {unreadCount} Unread
                  </span>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    All caught up!
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => handleMarkAsRead(n.id)}
                      className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition cursor-pointer ${!n.read ? 'bg-blue-50/20 dark:bg-blue-950/10' : ''}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-xs font-bold ${!n.read ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {n.title}
                        </span>
                        {!n.read && <span className="h-1.5 w-1.5 mt-1 bg-blue-600 dark:bg-blue-400 rounded-full"></span>}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Details */}
        <div className="flex items-center space-x-3 border-l border-slate-200 pl-4 dark:border-slate-800">
          <div className="hidden lg:block text-right">
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {profile.displayName || 'Team Member'}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider">
              {profile.department}
            </div>
          </div>
          <img
            src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`}
            alt="Profile Avatar"
            className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-700"
          />
        </div>

        {/* Logout */}
        <button
          onClick={signOutUser}
          className="rounded-full p-2 text-red-500 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/20 dark:hover:text-red-300"
          title="Sign Out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </nav>
  );
};
