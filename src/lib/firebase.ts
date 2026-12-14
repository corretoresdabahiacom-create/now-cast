import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut as fbSignOut, GoogleAuthProvider, signInWithPopup, User } from 'firebase/auth';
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

/**
 * Modo demonstração: só liga com VITE_DEMO_MODE=true.
 * Nele existem contas fictícias e dados guardados apenas no navegador.
 * Em produção deixe desligado: as contas fictícias não funcionam e o login
 * passa a depender só do Firebase Auth.
 */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

/** Firebase configurado de verdade (não as chaves de exemplo). */
export const FIREBASE_READY = Boolean(
  auth && import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'dummy_api_key'
);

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

// Senhas das contas fictícias. Só valem no modo demonstração e não dão
// acesso a nenhum dado do Firestore (não existe usuário real por trás delas).
const demoPasswords: Record<string, string> = {
  'usuario@nowcast.com': 'usuario123',
  'admin@nowcast.com': 'admin2130'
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

/**
 * Monta a conta exibida no app a partir do usuário do Firebase.
 * O papel de administrador vem só de uma custom claim (admin: true) definida
 * no servidor, nunca do e-mail digitado no navegador.
 */
async function toAccount(user: User, fallbackName?: string): Promise<UserAccount> {
  let role: UserAccount['role'] = 'user';
  try {
    const token = await user.getIdTokenResult();
    if (token.claims.admin === true) role = 'admin';
  } catch {
    role = 'user';
  }
  const name = user.displayName || fallbackName || (user.email || 'Usuário').split('@')[0];
  return {
    email: user.email || '',
    name,
    avatar: name.slice(0, 2).toUpperCase(),
    role,
    biometricEnabled: false
  };
}

export async function loginWithCredentials(email: string, pass: string): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();

  if (DEMO_MODE && demoPasswords[cleanEmail] && demoPasswords[cleanEmail] === pass) {
    const u = defaultUsers[cleanEmail];
    setStoredUser(u);
    return u;
  }

  if (FIREBASE_READY) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      const u = await toAccount(cred.user);
      setStoredUser(u);
      return u;
    } catch {
      throw new Error('E-mail ou senha inválidos.');
    }
  }

  throw new Error('Login indisponível no momento. Tente novamente mais tarde.');
}

export async function signupWithCredentials(email: string, pass: string, name: string): Promise<UserAccount> {
  if (!FIREBASE_READY) {
    throw new Error('Cadastro indisponível no momento.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), pass);
  if (name) {
    try { await updateProfile(cred.user, { displayName: name }); } catch {}
  }
  const u = await toAccount(cred.user, name);
  setStoredUser(u);
  return u;
}

export async function loginWithBiometrics(): Promise<UserAccount> {
  // A biometria ainda é só uma simulação visual (sem WebAuthn).
  // Por isso só existe no modo demonstração.
  if (!DEMO_MODE) {
    throw new Error('Login por biometria ainda não está disponível.');
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      const u = defaultUsers['usuario@nowcast.com'];
      setStoredUser(u);
      resolve(u);
    }, 1500);
  });
}

export async function loginWithGoogle(): Promise<UserAccount> {
  if (FIREBASE_READY) {
    const provider = new GoogleAuthProvider();
    const res = await signInWithPopup(auth, provider);
    const u = await toAccount(res.user);
    setStoredUser(u);
    return u;
  }
  if (DEMO_MODE) {
    const u = defaultUsers['usuario@nowcast.com'];
    setStoredUser(u);
    return u;
  }
  throw new Error('Login com Google indisponível no momento.');
}

export function logoutUser() {
  if (auth) {
    try { fbSignOut(auth); } catch {}
  }
  setStoredUser(null);
}
