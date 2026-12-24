import type { TFunction } from 'i18next';
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Auth schemas
// ---------------------------------------------------------------------------
// The schemas are functions so that their messages are translated:
//
//   const { t } = useTranslation();
//   const schema = createRegisterSchema(t);
//
// They only check what the browser can know. The backend has the last word, for
// example about passwords that are too common.

/** Same as `MinimumLengthValidator` in the nimoh_base password settings. */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

/** Rules for a new password: length only, no required kinds of characters. */
const newPassword = (t: TFunction) =>
  z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      t('validation.passwordMin', { min: PASSWORD_MIN_LENGTH }),
    )
    .max(
      PASSWORD_MAX_LENGTH,
      t('validation.passwordMax', { max: PASSWORD_MAX_LENGTH }),
    );

const emailAddress = (t: TFunction) => z.email(t('validation.email'));

/** Login form. Existing passwords may be older than the current rules. */
export const createLoginSchema = (t: TFunction) =>
  z.object({
    email_or_username: z.string().min(1, t('auth.credentialRequired')),
    password: z.string().min(1, t('auth.passwordRequired')),
  });

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;

/** Registration form. */
export const createRegisterSchema = (t: TFunction) =>
  z
    .object({
      first_name: z
        .string()
        .min(1, t('validation.firstNameRequired'))
        .max(150, t('validation.maxLength', { max: 150 })),
      last_name: z
        .string()
        .min(1, t('validation.lastNameRequired'))
        .max(150, t('validation.maxLength', { max: 150 })),
      username: z
        .string()
        .min(2, t('validation.usernameMin', { min: 2 }))
        .max(150, t('validation.maxLength', { max: 150 }))
        .regex(/^[^\s@]+$/, t('validation.usernameFormat')),
      email: emailAddress(t),
      display_name: z
        .string()
        .max(50, t('validation.maxLength', { max: 50 }))
        .optional(),
      password: newPassword(t),
      password_confirm: z.string().min(1, t('validation.passwordConfirmRequired')),
      privacy_policy_accepted: z.boolean().refine(accepted => accepted, {
        message: t('validation.privacyRequired'),
      }),
      terms_of_service_accepted: z.boolean().refine(accepted => accepted, {
        message: t('validation.termsRequired'),
      }),
    })
    .refine(data => data.password === data.password_confirm, {
      message: t('validation.passwordMismatch'),
      path: ['password_confirm'],
    });

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;

/** Any form that asks for nothing but an email address. */
export const createEmailSchema = (t: TFunction) => z.object({ email: emailAddress(t) });

export type EmailFormValues = z.infer<ReturnType<typeof createEmailSchema>>;

/** New password from the link in the reset email. */
export const createResetPasswordSchema = (t: TFunction) =>
  z
    .object({
      new_password: newPassword(t),
      new_password_confirm: z.string().min(1, t('validation.passwordConfirmRequired')),
    })
    .refine(data => data.new_password === data.new_password_confirm, {
      message: t('validation.passwordMismatch'),
      path: ['new_password_confirm'],
    });

export type ResetPasswordFormValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;

/** Second sign-in step: six digits, or a backup code. */
export const createTwoFactorSchema = (t: TFunction) =>
  z.object({ code: z.string().trim().min(1, t('auth.twoFactor.codeRequired')) });

export type TwoFactorFormValues = z.infer<ReturnType<typeof createTwoFactorSchema>>;

// ---------------------------------------------------------------------------
// Add domain-specific schemas below
// ---------------------------------------------------------------------------
// Example:
//
// export const createItemSchema = (t: TFunction) =>
//   z.object({
//     name: z.string().min(1, t('items.nameRequired')).max(100),
//     description: z.string().max(500).optional(),
//   });
// export type ItemFormValues = z.infer<ReturnType<typeof createItemSchema>>;
