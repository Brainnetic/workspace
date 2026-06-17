import { initializeApp, getApps } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import firebaseConfig from '../../../firebase-applet-config.json';

export async function createNewUserInAuth(email: string, pass: string): Promise<string> {
  const existingApp = getApps().find(app => app.name === 'SecondaryApp');
  const secondaryApp = existingApp || initializeApp(firebaseConfig, 'SecondaryApp');
  const secondaryAuth = getAuth(secondaryApp);
  
  const result = await createUserWithEmailAndPassword(secondaryAuth, email, pass);
  return result.user.uid;
}
