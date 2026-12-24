import type { ReactNode } from 'react';

import { AuthBranding } from '../AuthBranding/AuthBranding';
import { AuthSplitPanel } from '../AuthSplitPanel/AuthSplitPanel';

import styles from '../ForgotPasswordForm/ForgotPasswordForm.module.scss';

export interface AuthMessageProps {
  title: string;
  body: ReactNode;
  /** Links, buttons or a small form below the text. */
  children?: ReactNode;
}

/** Full-screen message in the look of the sign-in pages, e.g. "Check your email". */
export function AuthMessage({ title, body, children }: AuthMessageProps) {
  return (
    <AuthSplitPanel
      view="forgot"
      brandingContent={<AuthBranding view="login" />}
      formContent={
        <div className={styles.successPanel}>
          <div role="status" aria-live="polite">
            <h1 className={styles.successTitle}>{title}</h1>
            <p className={styles.successBody}>{body}</p>
          </div>
          {children}
        </div>
      }
    />
  );
}
