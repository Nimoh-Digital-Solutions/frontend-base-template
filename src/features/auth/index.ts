/**
 * Auth feature public API
 *
 * Import from '@features/auth' in consuming code — never reach
 * into sub-directories directly from outside this feature.
 *
 * @example
 * import { AuthPage, useAuth, useAuthStore, useInitAuth } from '@features/auth';
 */
export { AuthBranding } from './components/AuthBranding/AuthBranding';
export { AuthRoutesWrapper } from './components/AuthRoutesWrapper/AuthRoutesWrapper';
export { AuthSplitPanel } from './components/AuthSplitPanel/AuthSplitPanel';
export { BackgroundPaths } from './components/BackgroundPaths/BackgroundPaths';
export { RegisterForm } from './components/RegisterForm/RegisterForm';
export { useAuth } from './hooks/useAuth';
export { useInitAuth } from './hooks/useInitAuth';
export { useSessionTimeout } from './hooks/useSessionTimeout';
export { initAuthInterceptors } from './interceptors';
export {
  authErrorInterceptor,
  authRequestInterceptor,
  csrfRequestInterceptor,
} from './interceptors/authInterceptors';
export { AuthPage } from './pages/AuthPage';
export { EmailVerifiedPage } from './pages/EmailVerifiedPage';
export { ResetPasswordPage } from './pages/ResetPasswordPage';
export { VerifyEmailPage } from './pages/VerifyEmailPage';
export { VerifyErrorPage } from './pages/VerifyErrorPage';
export { authService } from './services/auth.service';
export type { AuthStore } from './stores/authStore';
export { getCsrfToken, setCsrfToken,useAuthStore } from './stores/authStore';
export type {
  AuthActions,
  AuthState,
  AuthUser,
  CsrfResponse,
  LoginPayload,
  LoginResponse,
  RefreshResponse,
  RegisterPayload,
  RegisterResponse,
  SignInResponse,
  SignInResult,
  TwoFactorChallenge,
} from './types/auth.types';
