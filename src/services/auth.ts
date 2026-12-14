/**
 * Mantido só por compatibilidade: a autenticação fica em src/lib/firebase.ts.
 * As contas fictícias (que antes aceitavam várias senhas e davam papel de
 * administrador pelo e-mail) foram removidas daqui; no modo demonstração
 * (VITE_DEMO_MODE=true) as contas de teste vêm de src/lib/firebase.ts.
 */
export {
  DEMO_MODE,
  defaultUsers as predefinedUsers,
  getStoredUser,
  setStoredUser,
  loginWithCredentials,
  signupWithCredentials,
  loginWithBiometrics,
  loginWithGoogle,
  logoutUser
} from '../lib/firebase';
