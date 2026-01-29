import { RegistrationState } from '../../core/services/registration-storage.service';

export type StepType =
  | 'method'
  | 'email'
  | 'additional'
  | 'terms';

export interface RegistrationStepConfig {
  id: StepType;
  title: string;
  isAvailable: (state: RegistrationState) => boolean;
  isValid: (state: RegistrationState) => boolean;
}

export const EMAIL_REGISTRATION_STEPS: RegistrationStepConfig[] = [
  {
    id: 'method',
    title: 'Registration method',
    isAvailable: () => true,
    isValid: state => state.method !== null,
  },

  {
    id: 'email',
    title: 'Basic information',
    isAvailable: state => state.method === 'email',
    isValid: state => state.emailData !== null,
  },

  {
    id: 'additional',
    title: 'Additional data',
    isAvailable: () => true,
    isValid: state => state.additionalData !== null,
  },

  {
    id: 'terms',
    title: 'Terms & Conditions',
    isAvailable: () => true,
    isValid: state =>
      !!state.terms &&
      state.terms.acceptedTerms === true &&
      state.terms.acceptedPersonalData === true,
  },
];

export const SOCIAL_REGISTRATION_STEPS: RegistrationStepConfig[] = [
  {
    id: 'method',
    title: 'Registration method',
    isAvailable: () => true,
    isValid: state => state.method !== null,
  },

  {
    id: 'additional',
    title: 'Additional data',
    isAvailable: () => true,
    isValid: state => state.additionalData !== null,
  },

  {
    id: 'terms',
    title: 'Terms & Conditions',
    isAvailable: () => true,
    isValid: state =>
      !!state.terms &&
      state.terms.acceptedTerms === true &&
      state.terms.acceptedPersonalData === true,
  },
];

export function getRegistrationSteps(
  state: RegistrationState
): RegistrationStepConfig[] {
  if (state.method === 'social') {
    return SOCIAL_REGISTRATION_STEPS;
  }

  return EMAIL_REGISTRATION_STEPS;
}
