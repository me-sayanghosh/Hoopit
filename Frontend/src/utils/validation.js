export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const PASSWORD_REQUIREMENTS_MESSAGE =
  'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.';

export const isValidEmail = (value) => EMAIL_REGEX.test(String(value || '').trim());

export const isStrongPassword = (value) => PASSWORD_REGEX.test(String(value || ''));
