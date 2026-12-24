import { APP_CONFIG } from '@configs';

/**
 * PATHS
 *
 * Centralised route path constants. Import directly from this file
 * (not from the @routes barrel) in components such as Header to avoid
 * circular dependencies: routesConfig → AppLayout → Header → routesConfig.
 *
 * @example
 * import { PATHS } from '@routes/config/paths';
 */
export const PATHS = {
  HOME: '/',
  COMPONENTS_DEMO: '/components',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_EMAIL: '/verify-email',
  // The backend links to the next three from its emails. Keep them the same.
  PASSWORD_RESET_CONFIRM: '/auth/reset-password/:uid/:token',
  EMAIL_VERIFIED: '/auth/verified',
  VERIFY_ERROR: '/auth/verify-error',
  SETTINGS: '/settings',
  NOT_FOUND: '*',
} as const;

/**
 * routeMetadata
 *
 * Static metadata for each route: document title and SEO description.
 * Co-located with PATHS to keep route config in one place and allow pages
 * to import metadata without depending on the full routesConfig module.
 *
 * @example
 * import { PATHS, routeMetadata } from '@routes/config/paths';
 * useDocumentTitle(routeMetadata[PATHS.HOME].title);
 */
export const routeMetadata = {
  [PATHS.HOME]: {
    title: 'Home',
    description: `Welcome to ${APP_CONFIG.appName}`,
  },
  [PATHS.COMPONENTS_DEMO]: {
    title: 'Components Library',
    description: 'Comprehensive showcase of all reusable components and design patterns',
  },
  [PATHS.LOGIN]: {
    title: 'Sign in',
    description: 'Sign in to your account',
  },
  [PATHS.REGISTER]: {
    title: 'Create Account',
    description: 'Create a new account',
  },
  [PATHS.FORGOT_PASSWORD]: {
    title: 'Forgot Password',
    description: 'Reset your account password',
  },
  [PATHS.PASSWORD_RESET_CONFIRM]: {
    title: 'Set New Password',
    description: 'Choose a new password for your account',
  },
  [PATHS.VERIFY_EMAIL]: {
    title: 'Check Your Email',
    description: 'Confirm your email address',
  },
  [PATHS.EMAIL_VERIFIED]: {
    title: 'Email Confirmed',
    description: 'Your email address is confirmed',
  },
  [PATHS.VERIFY_ERROR]: {
    title: 'Link Expired',
    description: 'Request a new verification email',
  },
  [PATHS.SETTINGS]: {
    title: 'Settings',
    description: 'Account settings',
  },
  [PATHS.NOT_FOUND]: {
    title: 'Page Not Found',
    description: 'The page you are looking for does not exist',
  },
} as const;
