export type RegistrationStep =
  | 'method'
  | 'email'
  | 'additional'
  | 'terms';

export const EMAIL_STEPS: RegistrationStep[] = [
  'method',
  'email',
  'additional',
  'terms',
];

export const SOCIAL_STEPS: RegistrationStep[] = [
  'method',
  'additional',
  'terms',
];
