import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useDocumentTitle } from '@hooks';
import { PATHS, routeMetadata } from '@routes/config/paths';

import { AuthMessage } from '../components/AuthMessage/AuthMessage';
import { ResendVerification } from '../components/ResendVerification/ResendVerification';

/** The backend sends the browser here when a verification link no longer works. */
export function VerifyErrorPage() {
  useDocumentTitle(routeMetadata[PATHS.VERIFY_ERROR].title);
  const { t } = useTranslation();

  return (
    <AuthMessage title={t('auth.verifyError.title')} body={t('auth.verifyError.body')}>
      <ResendVerification />
      <Link to={PATHS.LOGIN}>{t('auth.forgotPassword.backToLogin')}</Link>
    </AuthMessage>
  );
}
