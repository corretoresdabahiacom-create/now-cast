import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut as fbSignOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { UserAccount } from '../types';

// Safe environment variables fallback
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "dummy_api_key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "nowcast-mvp.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "nowcast-mvp",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "nowcast-mvp.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef"
};

let app: any;
let auth: any;
let db: any;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn("Firebase init offline fallback:", err);
}

export { auth, db };

export const defaultUsers: Record<string, UserAccount> = {
  'usuario@nowcast.com': {
    email: 'usuario@nowcast.com',
    name: 'João Dias (Operador)',
    avatar: 'JD',
    role: 'user',
    biometricEnabled: true
  },
  'admin@nowcast.com': {
    email: 'admin@nowcast.com',
    name: 'Admin Global NowCast',
    avatar: 'AD',
    role: 'admin',
    biometricEnabled: true
  }
};

export function getStoredUser(): UserAccount | null {
  const data = localStorage.getItem('nowcast_user_session');
  if (data) {
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
  return null;
}

export function setStoredUser(user: UserAccount | null) {
  if (user) {
    localStorage.setItem('nowcast_user_session', JSON.stringify(user));
  } else {
    localStorage.removeItem('nowcast_user_session');
  }
}

export async function loginWithCredentials(email: string, pass: string): Promise<UserAccount> {
  // Check exact simulated MVP accounts requested in prompt
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail === 'usuario@nowcast.com' && pass === 'usuario123') {
    const u = defaultUsers['usuario@nowcast.com'];
    setStoredUser(u);
    return u;
  }
  if (cleanEmail === 'admin@nowcast.com' && pass === 'admin2130') {
    const u = defaultUsers['admin@nowcast.com'];
    setStoredUser(u);
    return u;
  }

  // Try real Firebase auth
  if (auth && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      const u: UserAccount = {
        email: cred.user.email || email,
        name: cred.user.displayName || email.split('@')[0],
        avatar: (cred.user.email || 'U').slice(0, 2).toUpperCase(),
        role: 'user',
        biometricEnabled: true
      };
      setStoredUser(u);
      return u;
    } catch (err: any) {
      throw new Error("Credenciais inválidas. Para testar o MVP use: usuario@nowcast.com / usuario123 ou admin@nowcast.com / admin2130");
    }
  }

  throw new Error("Credenciais incorretas. Use usuario@nowcast.com / usuario123 ou admin@nowcast.com / admin2130");
}

export async function loginWithBiometrics(): Promise<UserAccount> {
  // Simulate FaceID / Fingerprint biometric scan
  return new Promise((resolve) => {
    setTimeout(() => {
      const u = defaultUsers['usuario@nowcast.com'];
      setStoredUser(u);
      resolve(u);
    }, 1500);
  });
}

export async function loginWithGoogle(): Promise<UserAccount> {
  if (auth && import.meta.env.VITE_FIREBASE_API_KEY) {
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      const u: UserAccount = {
        email: res.user.email || 'google@nowcast.com',
        name: res.user.displayName || 'Usuário Google',
        avatar: (res.user.displayName || 'G').slice(0, 2).toUpperCase(),
        role: 'user',
        biometricEnabled: true
      };
      setStoredUser(u);
      return u;
    } catch (e) {
      console.warn("Google popup blocked or offline, using demo fallback");
    }
  }
  const u: UserAccount = {
    email: 'google.auth@nowcast.com',
    name: 'Analista Google Workspace',
    avatar: 'GW',
    role: 'user',
    biometricEnabled: true
  };
  setStoredUser(u);
  return u;
}

export function logoutUser() {
  if (auth) {
    try { fbSignOut(auth); } catch {}
  }
  setStoredUser(null);
}
