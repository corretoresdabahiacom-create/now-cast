import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as fbSignOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { UserAccount } from '../types';

/**
 * Conta admin principal solicitada para o Firebase
 */
export const CURRENT_FIREBASE_ACCOUNT = 'admmeuarmazem@gmail.com';

export const predefinedUsers: Record<string, UserAccount> = {
  'admmeuarmazem@gmail.com': {
    email: 'admmeuarmazem@gmail.com',
    name: 'Gestor Meu Armazém (Admin)',
    avatar: 'MA',
    role: 'admin',
    biometricEnabled: true
  },
  'usuario@nowcast.com': {
    email: 'usuario@nowcast.com',
    name: 'João Dias (Operador de Campo)',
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

export function setStoredUser(user: UserAccount | null): void {
  if (user) {
    localStorage.setItem('nowcast_user_session', JSON.stringify(user));
  } else {
    localStorage.removeItem('nowcast_user_session');
  }
}

/**
 * Autenticação via credenciais (suporte a login/signup e credenciais predefinidas)
 */
export async function loginWithCredentials(email: string, pass: string): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Verificação de contas predefinidas do MVP
  if (cleanEmail === 'admmeuarmazem@gmail.com' && (pass === 'armazem123' || pass === 'admin123' || pass === 'admin2130' || pass === 'usuario123')) {
    const user = predefinedUsers['admmeuarmazem@gmail.com'];
    setStoredUser(user);
    return user;
  }

  if (cleanEmail === 'usuario@nowcast.com' && pass === 'usuario123') {
    const user = predefinedUsers['usuario@nowcast.com'];
    setStoredUser(user);
    return user;
  }

  if (cleanEmail === 'admin@nowcast.com' && pass === 'admin2130') {
    const user = predefinedUsers['admin@nowcast.com'];
    setStoredUser(user);
    return user;
  }

  // 2. Tentativa com Firebase Auth Real
  if (auth && import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'dummy_api_key') {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      const user: UserAccount = {
        email: cred.user.email || email,
        name: cred.user.displayName || email.split('@')[0],
        avatar: (cred.user.email || 'U').slice(0, 2).toUpperCase(),
        role: cleanEmail === 'admmeuarmazem@gmail.com' ? 'admin' : 'user',
        biometricEnabled: true
      };
      setStoredUser(user);
      return user;
    } catch (err: any) {
      throw new Error('Credenciais inválidas. Use usuario@nowcast.com / usuario123 ou admmeuarmazem@gmail.com / armazem123');
    }
  }

  throw new Error('Credenciais incorretas. Contas predefinidas: usuario@nowcast.com (senha: usuario123) ou admmeuarmazem@gmail.com (senha: armazem123)');
}

/**
 * Cadastro de novo usuário no Firebase Auth
 */
export async function signupWithCredentials(email: string, pass: string, name: string): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();

  if (auth && import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'dummy_api_key') {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const user: UserAccount = {
        email: cred.user.email || email,
        name: name || email.split('@')[0],
        avatar: (name || email).slice(0, 2).toUpperCase(),
        role: cleanEmail === 'admmeuarmazem@gmail.com' ? 'admin' : 'user',
        biometricEnabled: true
      };
      setStoredUser(user);
      return user;
    } catch (err: any) {
      console.warn('Firebase signup falhou, registrando localmente no MVP:', err);
    }
  }

  // Fallback de cadastro offline
  const newUser: UserAccount = {
    email: cleanEmail,
    name: name || cleanEmail.split('@')[0],
    avatar: (name || cleanEmail).slice(0, 2).toUpperCase(),
    role: cleanEmail === 'admmeuarmazem@gmail.com' ? 'admin' : 'user',
    biometricEnabled: true
  };
  predefinedUsers[cleanEmail] = newUser;
  setStoredUser(newUser);
  return newUser;
}

/**
 * Placeholder para Autenticação Biométrica no Celular (WebAuthn / TouchID / FaceID)
 */
export async function loginWithBiometrics(): Promise<UserAccount> {
  return new Promise((resolve, reject) => {
    // Simula tempo de leitura biométrica do hardware móvel
    setTimeout(() => {
      // Prioriza a conta admmeuarmazem ou usuario@nowcast na biometria
      const lastSession = getStoredUser();
      const user = lastSession || predefinedUsers['admmeuarmazem@gmail.com'] || predefinedUsers['usuario@nowcast.com'];
      setStoredUser(user);
      resolve(user);
    }, 1200);
  });
}

/**
 * Login com Google Workspace
 */
export async function loginWithGoogle(): Promise<UserAccount> {
  if (auth && import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'dummy_api_key') {
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      const user: UserAccount = {
        email: res.user.email || 'google@nowcast.com',
        name: res.user.displayName || 'Usuário Google',
        avatar: (res.user.displayName || 'G').slice(0, 2).toUpperCase(),
        role: res.user.email?.toLowerCase() === 'admmeuarmazem@gmail.com' ? 'admin' : 'user',
        biometricEnabled: true
      };
      setStoredUser(user);
      return user;
    } catch (e) {
      console.warn('Google Auth popup error/offline, using fallback');
    }
  }

  const user = predefinedUsers['admmeuarmazem@gmail.com'];
  setStoredUser(user);
  return user;
}

/**
 * Logout
 */
export function logoutUser(): void {
  if (auth) {
    try { fbSignOut(auth); } catch {}
  }
  setStoredUser(null);
}
