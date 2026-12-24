import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { createEmailSchema, type EmailFormValues } from '@configs/validationSchemas';
import { Mail } from 'lucide-react';

import { authService } from '../../services/auth.service';
import { applyServerError } from '../../utils/applyServerError';
import { makeZodResolver } from '../../utils/zodResolver';

import styles from '../ForgotPasswordForm/ForgotPasswordForm.module.scss';

/** Small form that sends the verification email again. */
export function ResendVerification({ email = '' }: { email?: string | undefined }) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<EmailFormValues>({
    resolver: makeZodResolver(createEmailSchema(t)),
    defaultValues: { email },
  });

  const submit = async (values: EmailFormValues) => {
    try {
      await authService.resendVerification(values.email);
    } catch (error: unknown) {
      applyServerError(error, setError, ['email'], t('auth.unknownError'));
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <div className={styles.fieldGroup}>
        <label className={styles.label} htmlFor="resend-email">
          {t('auth.forgotPassword.emailLabel')}
        </label>
        <div className={styles.inputWrapper}>
          <Mail className={styles.inputIcon} aria-hidden="true" />
          <input
            id="resend-email"
            type="email"
            autoComplete="email"
            className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
            {...register('email')}
          />
        </div>
        {errors.email && (
          <p className={styles.fieldError} role="alert">{errors.email.message}</p>
        )}
      </div>

      {errors.root && (
        <p className={styles.serverError} role="alert">{errors.root.message}</p>
      )}
      {isSubmitSuccessful && <p role="status">{t('auth.verifyEmail.resent')}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className={styles.submitBtn}
      >
        {t('auth.verifyEmail.resend')}
      </button>
    </form>
  );
}
