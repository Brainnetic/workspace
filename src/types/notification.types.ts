export interface AppNotification {
  id: string;
  userId?: string; // if null, it is a global announcement
  title: string;
  message: string;
  type: 'INFO' | 'TASK' | 'ATTENDANCE' | 'TRAINING' | 'CHAT' | 'ANNOUNCEMENT';
  read: boolean;
  createdAt: string;
}
