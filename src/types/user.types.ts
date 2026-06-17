export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE' | 'INTERN';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  department: string;
  joinDate: string;
  phone?: string;
  status?: 'active' | 'inactive';
}
