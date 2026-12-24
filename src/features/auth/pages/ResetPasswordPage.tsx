import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

import { createResetPasswordSchema, PASSWORD_MIN_LENGTH, type ResetPasswordFormValues } from '@configs/validationSchemas';
import { useDocumentTitle } from '@hooks';
import { PATHS, routeMetadata } from '@routes/config/paths';
import { Lock } from 'lucide-react';

import { AuthBranding } from '../components/AuthBranding/AuthBranding';
import { AuthMessage } from '../components/AuthMessage/AuthMessage';
import { AuthSplitPanel } from '../components/AuthSplitPanel/AuthSplitPanel';
import { authService } from '../services/auth.service';
import { applyServerError } from '../utils/applyServerError';
import { makeZodResolver } from '../utils/zodResolver';

import styles from '../components/ForgotPasswordForm/ForgotPasswordForm.module.scss';

const FIELDS = ['new_password', 'new_password_confirm'] as const;

/** Target of the link in the password reset email: choose a new password. */
export function ResetPasswordPage() {
  useDocumentTitle(routeMetadata[PATHS.PASSWORD_RESET_CONFIRM].title);
  const { t } = useTranslation();
  const { uid = '', token = '' } = useParams();
  const [isDone, setIsDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: makeZodResolver(createResetPasswordSchema(t)),
    mode: 'onTouched',
  });

  const submit = async (values: ResetPasswordFormValues) => {
    try {
      await authService.confirmPasswordReset(uid, token, values.new_password);
      setIsDone(true);
    } catch (error: unknown) {
      applyServerError(error, setError, FIELDS, t('auth.unknownError'));
    }
  };

  if (isDone) {
    return (
      <AuthMessage
        title={t('auth.resetPassword.doneTitle')}
        body={t('auth.resetPassword.doneBody')}
      >
        <Link to={PATHS.LOGIN}>{t('auth.signIn')}</Link>
      </AuthMessage>
    );
  }

  const labels = {
    new_password: t('auth.resetPassword.newPasswordLabel'),
    new_password_confirm: t('auth.register.confirmPasswordLabel'),
  };

  return (
    <AuthSplitPanel
      view="forgot"
      brandingContent={<AuthBranding view="login" />}
      formContent={
        <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
          <div className={styles.heading}>
            <h1 className={styles.title}>{t('auth.resetPassword.title')}</h1>
            <p className={styles.subtitle}>
              {t('auth.resetPassword.subtitle', { min: PASSWORD_MIN_LENGTH })}
            </p>
          </div>

          {FIELDS.map(field => (
            <div key={field} className={styles.fieldGroup}>
              <label className={styles.label} htmlFor={field}>
                {labels[field]}
              </label>
              <div className={styles.inputWrapper}>
                <Lock className={styles.inputIcon} aria-hidden="true" />
                <input
                  id={field}
                  type="password"
                  autoComplete="new-password"
                  className={`${styles.input} ${errors[field] ? styles.inputError : ''}`}
                  {...register(field)}
                />
              </div>
              {errors[field] && (
                <p className={styles.fieldError} role="alert">{errors[field].message}</p>
              )}
            </div>
          ))}

          {errors.root && (
            <p className={styles.serverError} role="alert">
              {errors.root.message}{' '}
              <Link to={PATHS.FORGOT_PASSWORD}>{t('auth.resetPassword.requestNew')}</Link>
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className={styles.submitBtn}
          >
            {t('auth.resetPassword.submit')}
          </button>
        </form>
      }
    />
  );
}
