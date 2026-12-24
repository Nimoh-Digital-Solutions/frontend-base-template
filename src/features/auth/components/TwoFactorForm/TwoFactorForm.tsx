import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { createTwoFactorSchema, type TwoFactorFormValues } from '@configs/validationSchemas';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

import { applyServerError } from '../../utils/applyServerError';
import { makeZodResolver } from '../../utils/zodResolver';

import styles from '../ForgotPasswordForm/ForgotPasswordForm.module.scss';

export interface TwoFactorFormProps {
  /** Called with the code. When it rejects, the form shows the reason. */
  onSubmit: (code: string) => void | Promise<void>;
  /** Give up and go back to the password form. */
  onBack: () => void;
}

/**
 * TwoFactorForm
 *
 * Second step of signing in for accounts with two-factor authentication. Takes the
 * six digits of an authenticator app, or one of the backup codes.
 */
export function TwoFactorForm({ onSubmit, onBack }: TwoFactorFormProps) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TwoFactorFormValues>({ resolver: makeZodResolver(createTwoFactorSchema(t)) });

  const submit = async ({ code }: TwoFactorFormValues) => {
    try {
      await onSubmit(code);
    } catch (error: unknown) {
      applyServerError(error, setError, ['code'], t('auth.unknownError'));
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <button type="button" onClick={onBack} className={styles.backBtn}>
        <ArrowLeft aria-hidden="true" />
        {t('auth.forgotPassword.backToLogin')}
      </button>

      <div className={styles.heading}>
        <h1 className={styles.title}>{t('auth.twoFactor.title')}</h1>
        <p className={styles.subtitle}>{t('auth.twoFactor.subtitle')}</p>
      </div>

      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor="two-factor-code">
          {t('auth.twoFactor.codeLabel')}
        </label>
        <div className={styles.inputWrapper}>
          <ShieldCheck className={styles.inputIcon} aria-hidden="true" />
          <input
            id="two-factor-code"
            type="text"
            autoComplete="one-time-code"
            autoCapitalize="none"
            spellCheck={false}
            className={`${styles.input} ${errors.code ? styles.inputError : ''}`}
            {...register('code')}
          />
        </div>
        {errors.code && (
          <p className={styles.fieldError} role="alert">{errors.code.message}</p>
        )}
      </div>

      {errors.root && (
        <p className={styles.serverError} role="alert">{errors.root.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className={styles.submitBtn}
      >
        {isSubmitting ? t('auth.twoFactor.loading') : t('auth.twoFactor.submit')}
      </button>
    </form>
  );
}
