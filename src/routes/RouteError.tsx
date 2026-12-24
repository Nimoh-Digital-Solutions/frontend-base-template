import { type ReactElement, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouteError } from 'react-router-dom';

import { captureException } from '@configs/sentry';

/**
 * RouteError
 *
 * Shown when a page fails to load or render. The router catches those errors
 * itself, so they never reach the `ErrorBoundary` in App.tsx.
 */
export function RouteError(): ReactElement {
  const { t } = useTranslation();
  const error = useRouteError();

  useEffect(() => captureException(error), [error]);

  return (
    <main role="alert" style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>{t('error.somethingWentWrong')}</h1>
      <button type="button" onClick={() => window.location.reload()}>
        {t('error.tryAgain')}
      </button>
    </main>
  );
}
