import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { PageLoader } from '@components/ui/PageLoader';
import { useDocumentTitle } from '@hooks';
import { PATHS, routeMetadata } from '@routes/config/paths';

import { AuthMessage } from '../components/AuthMessage/AuthMessage';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/auth.service';

/**
 * EmailVerifiedPage
 *
 * The backend sends the browser here after a verification link was opened, with a
 * one-time token to sign in. Without a usable token the address is still verified,
 * so the user is asked to sign in with the password.
 */
export function EmailVerifiedPage() {
  useDocumentTitle(routeMetadata[PATHS.EMAIL_VERIFIED].title);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { completeSignIn } = useAuth();
  const [searchParams] = useSearchParams();
  const [exchangeToken] = useState(() => searchParams.get('exchange_token'));
  const [isSigningIn, setIsSigningIn] = useState(exchangeToken !== null);
  const hasRun = useRef(false);

  useEffect(() => {
    // The token works once; React's strict mode runs effects twice
    if (!exchangeToken || hasRun.current) return;
    hasRun.current = true;

    // Keep the token out of the browser history
    void navigate(PATHS.EMAIL_VERIFIED, { replace: true });

    void authService
      .exchangeToken(exchangeToken)
      .then(response => {
        const target = completeSignIn(response) === 'signed_in' ? PATHS.HOME : PATHS.LOGIN;
        void navigate(target, { replace: true });
      })
      .catch(() => setIsSigningIn(false));
  }, [exchangeToken, navigate, completeSignIn]);

  if (isSigningIn) return <PageLoader />;

  return (
    <AuthMessage title={t('auth.emailVerified.title')} body={t('auth.emailVerified.body')}>
      <Link to={PATHS.LOGIN}>{t('auth.signIn')}</Link>
    </AuthMessage>
  );
}
