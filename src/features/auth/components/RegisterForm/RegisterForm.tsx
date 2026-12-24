import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { createRegisterSchema, type RegisterFormValues } from '@configs/validationSchemas';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';

import type { RegisterPayload } from '../../types/auth.types';
import { applyServerError } from '../../utils/applyServerError';
import { makeZodResolver } from '../../utils/zodResolver';

import styles from './RegisterForm.module.scss';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
export interface RegisterFormProps {
  /**
   * Called with validated form data. When it rejects, the form shows the reason,
   * next to the field if the server names one.
   */
  onSubmit: (payload: RegisterPayload) => void | Promise<void>;
  /** Triggers the parent to navigate to the login view. */
  onToggle: () => void;
}

const FIELDS = [
  'first_name',
  'last_name',
  'username',
  'email',
  'display_name',
  'password',
  'password_confirm',
] as const;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * RegisterForm
 *
 * Split-panel registration form.
 * - Business logic wired to RHF + Zod; matches RegisterPayload type contract.
 */
export function RegisterForm({ onSubmit, onToggle }: RegisterFormProps) {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: makeZodResolver(createRegisterSchema(t)),
    mode: 'onTouched',
  });

  const handleFormSubmit = async (values: RegisterFormValues) => {
    const payload: RegisterPayload = {
      first_name: values.first_name,
      last_name: values.last_name,
      username: values.username,
      email: values.email,
      password: values.password,
      password_confirm: values.password_confirm,
      privacy_policy_accepted: values.privacy_policy_accepted,
      terms_of_service_accepted: values.terms_of_service_accepted,
    };
    if (values.display_name) payload.display_name = values.display_name;
    try {
      await onSubmit(payload);
    } catch (error: unknown) {
      applyServerError(error, setError, FIELDS, t('auth.unknownError'));
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t('auth.register.heading', 'Create your account')}</h1>
        <p className={styles.subtitle}>
          {t('auth.register.subtitle', 'Get started today — it only takes a minute.')}
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit(handleFormSubmit)} noValidate>
        {/* Name row */}
        <div className={styles.nameRow}>
          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="first_name">
              {t('auth.register.firstNameLabel', 'First Name')}
            </label>
            <div className={styles.inputWrapper}>
              <User className={styles.inputIcon} aria-hidden="true" />
              <input
                id="first_name"
                type="text"
                autoComplete="given-name"
                placeholder="Jane"
                className={`${styles.input} ${errors.first_name ? styles.inputError : ''}`}
                {...register('first_name')}
              />
            </div>
            {errors.first_name && (
              <p className={styles.fieldError} role="alert">{errors.first_name.message}</p>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="last_name">
              {t('auth.register.lastNameLabel', 'Last Name')}
            </label>
            <div className={styles.inputWrapper}>
              <User className={styles.inputIcon} aria-hidden="true" />
              <input
                id="last_name"
                type="text"
                autoComplete="family-name"
                placeholder="Doe"
                className={`${styles.input} ${errors.last_name ? styles.inputError : ''}`}
                {...register('last_name')}
              />
            </div>
            {errors.last_name && (
              <p className={styles.fieldError} role="alert">{errors.last_name.message}</p>
            )}
          </div>
        </div>

        {/* Username */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="username">
            {t('auth.register.usernameLabel', 'Username')}
          </label>
          <div className={styles.inputWrapper}>
            <User className={styles.inputIcon} aria-hidden="true" />
            <input
              id="username"
              type="text"
              autoComplete="username"
              placeholder="janedoe"
              className={`${styles.input} ${errors.username ? styles.inputError : ''}`}
              {...register('username')}
            />
          </div>
          {errors.username && (
            <p className={styles.fieldError} role="alert">{errors.username.message}</p>
          )}
        </div>

        {/* Email */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="reg-email">
            {t('auth.register.emailLabel', 'Email Address')}
          </label>
          <div className={styles.inputWrapper}>
            <Mail className={styles.inputIcon} aria-hidden="true" />
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="your@email.com"
              className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
              {...register('email')}
            />
          </div>
          {errors.email && (
            <p className={styles.fieldError} role="alert">{errors.email.message}</p>
          )}
        </div>

        {/* Display name */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="display_name">
            {t('auth.register.displayNameLabel')}
            <span className={styles.optional}> ({t('common.optional')})</span>
          </label>
          <div className={styles.inputWrapper}>
            <User className={styles.inputIcon} aria-hidden="true" />
            <input
              id="display_name"
              type="text"
              autoComplete="nickname"
              className={`${styles.input} ${errors.display_name ? styles.inputError : ''}`}
              {...register('display_name')}
            />
          </div>
          {errors.display_name && (
            <p className={styles.fieldError} role="alert">{errors.display_name.message}</p>
          )}
        </div>

        {/* Password */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="reg-password">
            {t('auth.passwordLabel', 'Password')}
          </label>
          <div className={styles.inputWrapper}>
            <Lock className={styles.inputIcon} aria-hidden="true" />
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
              {...register('password')}
            />
          </div>
          {errors.password && (
            <p className={styles.fieldError} role="alert">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm password */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="password_confirm">
            {t('auth.register.confirmPasswordLabel', 'Confirm Password')}
          </label>
          <div className={styles.inputWrapper}>
            <Lock className={styles.inputIcon} aria-hidden="true" />
            <input
              id="password_confirm"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className={`${styles.input} ${errors.password_confirm ? styles.inputError : ''}`}
              {...register('password_confirm')}
            />
          </div>
          {errors.password_confirm && (
            <p className={styles.fieldError} role="alert">{errors.password_confirm.message}</p>
          )}
        </div>

        {/* Legal checkboxes */}
        <div className={styles.checkboxGroup}>
          <label className={styles.checkboxLabel}>
            <input type="checkbox" className={styles.checkbox} {...register('privacy_policy_accepted')} />
            <span>
              {t('auth.register.privacyAccept', 'I accept the')}{' '}
              <button type="button" className={styles.legalLink}>{t('auth.register.privacyPolicy', 'Privacy Policy')}</button>
            </span>
          </label>
          {errors.privacy_policy_accepted && (
            <p className={styles.fieldError} role="alert">{errors.privacy_policy_accepted.message}</p>
          )}

          <label className={styles.checkboxLabel}>
            <input type="checkbox" className={styles.checkbox} {...register('terms_of_service_accepted')} />
            <span>
              {t('auth.register.termsAccept', 'I accept the')}{' '}
              <button type="button" className={styles.legalLink}>{t('auth.register.termsOfService', 'Terms of Service')}</button>
            </span>
          </label>
          {errors.terms_of_service_accepted && (
            <p className={styles.fieldError} role="alert">{errors.terms_of_service_accepted.message}</p>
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
          {isSubmitting
            ? t('auth.creatingAccount')
            : t('auth.register.submit', 'Create Account')}
          {!isSubmitting && <ArrowRight aria-hidden="true" />}
        </button>
      </form>

      <p className={styles.togglePrompt}>
        {t('auth.register.alreadyHaveAccount', 'Already have an account?')}{' '}
        <button type="button" onClick={onToggle} className={styles.toggleLink}>
          {t('auth.signIn', 'Sign in')}
        </button>
      </p>
    </div>
  );
}
