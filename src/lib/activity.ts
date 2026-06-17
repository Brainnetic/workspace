import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { AppNotification } from '@/types/notification.types';

export const logActivityNotification = async (
  title: string,
  message: string,
  type: AppNotification['type'],
  userId: string = 'global',
  isDemo: boolean = false
) => {
  const newNotif: Omit<AppNotification, 'id'> = {
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString()
  };

  if (isDemo) {
    try {
      const stored = localStorage.getItem('local_notifications');
      let list: AppNotification[] = [];
      if (stored) {
        list = JSON.parse(stored);
      } else {
        // Default fallbacks
        list = [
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
      }
      const item: AppNotification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...newNotif
      };
      
      const updatedList = [item, ...list];
      localStorage.setItem('local_notifications', JSON.stringify(updatedList));
      
      // Dispatch storage event to trigger update in navbar
      window.dispatchEvent(new Event('storage_notifications_updated'));
    } catch (e) {
      console.error('Failed to log demo activity notification:', e);
    }
  } else {
    try {
      await addDoc(collection(db, 'notifications'), newNotif);
    } catch (error) {
      console.error('Failed to log Firestore activity notification:', error);
    }
  }
};
