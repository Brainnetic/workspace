"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { UserProfile, UserRole } from '@/types/user.types';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, fullName: string, department: string, role: UserRole) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateProfileRole: (role: UserRole) => Promise<void>;
  updateProfileDetails: (displayName: string, department: string, phone: string) => Promise<void>;
  isDemo: boolean;
  loginAsDemo: (role: UserRole) => void;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Load a demo profile if selected and saved
  useEffect(() => {
    const savedDemo = localStorage.getItem('demo_profile');
    if (savedDemo) {
      try {
        const demoProf = JSON.parse(savedDemo) as UserProfile;
        setProfile(demoProf);
        setIsDemo(true);
        setLoading(false);
      } catch (e) {
        localStorage.removeItem('demo_profile');
      }
    }
  }, []);

  const clearAuthError = () => setAuthError(null);

  useEffect(() => {
    if (isDemo) return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        const isGmailRestricted = firebaseUser.email && 
          firebaseUser.email.endsWith('@gmail.com') && 
          firebaseUser.email !== 'cyberbuds.team@gmail.com' && 
          firebaseUser.email !== 'ykgupta042@gmail.com';

        if (isGmailRestricted) {
          try {
            await signOut(auth);
          } catch (e) {
            console.error("Auto sign out failed", e);
          }
          setUser(null);
          setProfile(null);
          setAuthError("Access Blocked: Standard @gmail.com accounts are not authorized for this internal portal. Please contact administrative HR or sign in with your corporate domain account.");
          setLoading(false);
          return;
        }

        setUser(firebaseUser);
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const isAdminEmail = firebaseUser.email === 'cyberbuds.team@gmail.com' || firebaseUser.email === 'pingus@cyberbuds.in';
        
        try {
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data() as UserProfile;
            if (isAdminEmail && data.role !== 'ADMIN') {
              data.role = 'ADMIN';
              data.department = 'Human Resources';
              await updateDoc(userDocRef, { role: 'ADMIN', department: 'Human Resources' });
            }
            setProfile(data);
          } else {
            // New user - default to INTERN metadata or ADMIN if matching email
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: isAdminEmail ? 'System Admin' : 'New Team Member',
              photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
              role: isAdminEmail ? 'ADMIN' : 'INTERN',
              department: isAdminEmail ? 'Human Resources' : 'Engineering',
              joinDate: new Date().toISOString().split('T')[0],
              status: 'active'
            };
            await setDoc(userDocRef, newProfile);
            setProfile(newProfile);
          }
        } catch (error) {
          // If offline or rule permission denied, handle gracefully
          console.warn("Could not load user profile from firestore; using local profile fallback");
          const fallbackProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || 'Team Member',
            photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
            role: isAdminEmail ? 'ADMIN' : 'INTERN',
            department: isAdminEmail ? 'Human Resources' : 'Engineering',
            joinDate: new Date().toISOString().split('T')[0],
            status: 'active'
          };
          setProfile(fallbackProfile);
        }
      } else {
        setUser(null);
        if (!localStorage.getItem('demo_profile')) {
          setProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isDemo]);

  const signInWithGoogle = async () => {
    setLoading(true);
    setIsDemo(false);
    setAuthError(null);
    localStorage.removeItem('demo_profile');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const email = result.user.email;
      if (email && email.endsWith('@gmail.com') && email !== 'cyberbuds.team@gmail.com' && email !== 'ykgupta042@gmail.com') {
        await signOut(auth);
        setUser(null);
        setProfile(null);
        setAuthError("Access Blocked: Standard @gmail.com accounts are not authorized for this internal portal. Please contact administrative HR or sign in with your corporate domain account.");
      }
    } catch (error: any) {
      console.error("Google login failed", error);
      setAuthError(error.message || "Authentication process failed.");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setIsDemo(false);
    setAuthError(null);
    localStorage.removeItem('demo_profile');
    try {
      const isGmailRestricted = email.endsWith('@gmail.com') && 
        email !== 'cyberbuds.team@gmail.com' && 
        email !== 'ykgupta042@gmail.com';

      if (isGmailRestricted) {
        setAuthError("Access Blocked: Standard @gmail.com accounts are not authorized for this internal portal. Please contact administrative HR or sign in with your corporate domain account.");
        setLoading(false);
        return;
      }

      // Check if it matches admin credentials
      if (email === 'pingus@cyberbuds.in' && pass === 'Cyber@2025') {
        try {
          await signInWithEmailAndPassword(auth, email, pass);
        } catch (error: any) {
          if (error.code === 'auth/operation-not-allowed') {
            // FALLBACK TO SIMULATED SESSION FOR ADMIN
            console.log("Firebase Auth Email/Password disabled in Console. Falling back to Local Auth Simulation.");
            const simProfile: UserProfile = {
              uid: 'simulated_admin',
              email: email,
              displayName: 'Workspace Admin',
              photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=sim_admin`,
              role: 'ADMIN',
              department: 'Human Resources',
              joinDate: new Date().toISOString().split('T')[0],
              status: 'active'
            };
            localStorage.setItem('demo_profile', JSON.stringify(simProfile));
            setProfile(simProfile);
            setIsDemo(true);
            return;
          } else if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
            // Try to create the admin user if they don't exist
            try {
              const result = await createUserWithEmailAndPassword(auth, email, pass);
              const userRef = doc(db, 'users', result.user.uid);
              const newProfile: UserProfile = {
                uid: result.user.uid,
                email: email,
                displayName: 'Workspace Admin',
                photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${result.user.uid}`,
                role: 'ADMIN',
                department: 'Human Resources',
                joinDate: new Date().toISOString().split('T')[0],
                status: 'active'
              };
              await setDoc(userRef, newProfile);
              setProfile(newProfile);
              return;
            } catch (createError: any) {
              if (createError.code === 'auth/operation-not-allowed') {
                // FALLBACK TO SIMULATED SESSION FOR ADMIN
                console.log("Firebase Auth Email/Password disabled in Console. Fallback to Admin Simulation.");
                const simProfile: UserProfile = {
                  uid: 'simulated_admin',
                  email: email,
                  displayName: 'Workspace Admin',
                  photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=sim_admin`,
                  role: 'ADMIN',
                  department: 'Human Resources',
                  joinDate: new Date().toISOString().split('T')[0],
                  status: 'active'
                };
                localStorage.setItem('demo_profile', JSON.stringify(simProfile));
                setProfile(simProfile);
                setIsDemo(true);
                return;
              }
              console.error("Auto creation of admin failed", createError);
              throw error; // throw original
            }
          }
          throw error;
        }
      } else {
        try {
          await signInWithEmailAndPassword(auth, email, pass);
        } catch (error: any) {
          if (error.code === 'auth/operation-not-allowed') {
            // FALLBACK TO SIMULATED CANDIDATE/INTERN OPERATION
            console.log("Firebase Auth Email/Password disabled in Console. Fallback to direct candidate database query.");
            
            try {
              const onboardingsSnapshot = await getDocs(collection(db, 'onboardings'));
              let matchedCandidate: any = null;
              
              onboardingsSnapshot.forEach((doc) => {
                const data = doc.data();
                const cleanEmail = email.trim().toLowerCase();
                const candAssignedEmail = data.checklist?.assignedEmail?.trim()?.toLowerCase();
                const candAssignedPassword = data.checklist?.assignedPassword;
                const candEmail = data.email?.trim()?.toLowerCase();
                
                // Check match of corporate credentials or original personal applicant lookup
                if (candAssignedEmail === cleanEmail && candAssignedPassword === pass) {
                  matchedCandidate = data;
                } else if (candEmail === cleanEmail && candAssignedPassword === pass) {
                  matchedCandidate = data;
                }
              });
              
              if (matchedCandidate) {
                const isIntern = matchedCandidate.employmentType === 'INTERN';
                const simProfile: UserProfile = {
                  uid: matchedCandidate.userId || `sim_${matchedCandidate.id}`,
                  email: email.trim().toLowerCase(),
                  displayName: matchedCandidate.fullName,
                  photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${matchedCandidate.id}`,
                  role: isIntern ? 'INTERN' : 'EMPLOYEE',
                  department: isIntern ? 'Quality Assurance' : 'Engineering',
                  joinDate: matchedCandidate.appliedDate || new Date().toISOString().split('T')[0],
                  status: 'active'
                };
                localStorage.setItem('demo_profile', JSON.stringify(simProfile));
                setProfile(simProfile);
                setIsDemo(true);
                return;
              } else {
                throw new Error("Invalid username or password in Cyberbuds Corporate Portal database.");
              }
            } catch (fsError: any) {
              console.error("Direct Firestore fallback login check failed or rejected: ", fsError);
              throw new Error(fsError.message || "Local verification failed. Please check credentials or enable Email/Password Authentication in Firebase console.");
            }
          } else {
            throw error;
          }
        }
      }
    } catch (error: any) {
      console.error("Email login failed", error);
      let errMsg = "Authentication failed. Please verify credentials.";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errMsg = "Invalid email or authorization password.";
      } else if (error.message) {
        errMsg = error.message;
      }
      setAuthError(errMsg);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, fullName: string, department: string, role: UserRole) => {
    setLoading(true);
    setIsDemo(false);
    setAuthError(null);
    localStorage.removeItem('demo_profile');
    try {
      const isGmailRestricted = email.endsWith('@gmail.com') && 
        email !== 'cyberbuds.team@gmail.com' && 
        email !== 'ykgupta042@gmail.com';

      if (isGmailRestricted) {
        setAuthError("Access Blocked: Standard @gmail.com accounts are not authorized for this internal portal. Please contact administrative HR or sign in with your corporate domain account.");
        setLoading(false);
        return;
      }

      const result = await createUserWithEmailAndPassword(auth, email, pass);
      const userRef = doc(db, 'users', result.user.uid);
      const newProfile: UserProfile = {
        uid: result.user.uid,
        email: email,
        displayName: fullName,
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${result.user.uid}`,
        role: role,
        department: department,
        joinDate: new Date().toISOString().split('T')[0],
        status: 'active'
      };
      await setDoc(userRef, newProfile);
      setProfile(newProfile);
    } catch (error: any) {
      console.error("Email sign up failed", error);
      let errMsg = "Access request failed. Please check parameters.";
      if (error.code === 'auth/email-already-in-use') {
        errMsg = "This corporate email address is already registered.";
      } else if (error.message) {
        errMsg = error.message;
      }
      setAuthError(errMsg);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginAsDemo = (role: UserRole) => {
    setLoading(true);
    setIsDemo(true);
    const names: Record<UserRole, string> = {
      ADMIN: 'Sarah Sengupta',
      MANAGER: 'Alex D\'Souza',
      EMPLOYEE: 'John Carter',
      INTERN: 'David Gupta'
    };
    const mockProfile: UserProfile = {
      uid: `demo_${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@cyberbuds.in`,
      displayName: names[role],
      photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`,
      role: role,
      department: role === 'ADMIN' ? 'Human Resources' : role === 'MANAGER' ? 'Engineering' : role === 'EMPLOYEE' ? 'Design' : 'Quality Assurance',
      joinDate: '2025-01-15',
      status: 'active',
      phone: '+1 (555) 019-2834'
    };
    localStorage.setItem('demo_profile', JSON.stringify(mockProfile));
    setProfile(mockProfile);
    setUser(null);
    setLoading(false);
  };

  const signOutUser = async () => {
    setLoading(true);
    if (isDemo) {
      localStorage.removeItem('demo_profile');
      setIsDemo(false);
      setProfile(null);
      setLoading(false);
    } else {
      try {
        await signOut(auth);
        setProfile(null);
        setUser(null);
      } catch (error) {
        console.error("Sign out failed", error);
      } finally {
        setLoading(false);
      }
    }
  };

  const updateProfileRole = async (newRole: UserRole) => {
    if (!profile) return;
    const updated = { ...profile, role: newRole };
    setProfile(updated);

    if (isDemo) {
      localStorage.setItem('demo_profile', JSON.stringify(updated));
    } else if (user) {
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), { role: newRole });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  const updateProfileDetails = async (displayName: string, department: string, phone: string) => {
    if (!profile) return;
    const updated = { ...profile, displayName, department, phone };
    setProfile(updated);

    if (isDemo) {
      localStorage.setItem('demo_profile', JSON.stringify(updated));
    } else if (user) {
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), { displayName, department, phone });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      signInWithGoogle, 
      signInWithEmail,
      signUpWithEmail,
      signOutUser,
      updateProfileRole,
      updateProfileDetails,
      isDemo,
      loginAsDemo,
      authError,
      clearAuthError
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
