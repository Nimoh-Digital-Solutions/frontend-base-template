import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

import { useDocumentTitle } from '@hooks';
import { PATHS, routeMetadata } from '@routes/config/paths';

import { AuthMessage } from '../components/AuthMessage/AuthMessage';
import { ResendVerification } from '../components/ResendVerification/ResendVerification';

/** Shown after registering: the user has to open the link in the email first. */
export function VerifyEmailPage() {
  useDocumentTitle(routeMetadata[PATHS.VERIFY_EMAIL].title);
  const { t } = useTranslation();
  const email = (useLocation().state as { email?: string } | null)?.email;

  return (
    <AuthMessage title={t('auth.verifyEmail.title')} body={t('auth.verifyEmail.body')}>
      <ResendVerification email={email} />
      <Link to={PATHS.LOGIN}>{t('auth.forgotPassword.backToLogin')}</Link>
    </AuthMessage>
  );
}
