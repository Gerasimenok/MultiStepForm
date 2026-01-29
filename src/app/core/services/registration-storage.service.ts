import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { signal } from '@angular/core';

export type RegistrationMethod = 'email' | 'social';

export type StepType =
  | 'method'
  | 'email'
  | 'additional'
  | 'terms';

export interface EmailData {
  email: string;
  name: string;
  country: string;
  phone?: {
    countryCode: string;
    number: string;
  };
}

export interface AdditionalData {
  address: {
    country: string;
    city: string;
    street: string;
  };
  birthDate: string;
  gender: string;
  guardian?: {
    name: string;
    email: string;
  };
}

export interface TermsData {
  acceptedTerms: boolean;
  acceptedPersonalData: boolean;
  newsletter: boolean;
}

export interface RegistrationState {
  method: RegistrationMethod | null;
  emailData: EmailData | null;
  additionalData: AdditionalData | null;
  terms: TermsData | null;
}

const STORAGE_KEY = 'registration_state';

@Injectable({ providedIn: 'root' })
export class RegistrationStorageService {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  private readonly _state = signal<RegistrationState>({
    method: null,
    emailData: null,
    additionalData: null,
    terms: null,
  });

  constructor() {
    if (this.isBrowser) {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this._state.set(JSON.parse(raw));
      }
    }
  }

  state() {
    return this._state();
  }

  private save(state: RegistrationState) {
    this._state.set(state);

    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }

  setMethod(method: RegistrationMethod) {
    this.save({
      ...this._state(),
      method,
    });
  }

  setEmailData(data: EmailData) {
    this.save({
      ...this._state(),
      emailData: data,
    });
  }

  setAdditionalData(data: AdditionalData) {
    this.save({
      ...this._state(),
      additionalData: data,
    });
  }

  setTerms(data: TermsData) {
    this.save({
      ...this._state(),
      terms: data,
    });
  }

  reset() {
    this.save({
      method: null,
      emailData: null,
      additionalData: null,
      terms: null,
    });
  }

  fillMockSocialData(): void {
    this.save({
      ...this._state(),
      method: 'social',
      emailData: {
        email: 'social.user@gmail.com',
        name: 'Social User',
        country: 'US',
        phone: {
          countryCode: '+1',
          number: '5551234567',
        },
      },
    });
  }

  isStepValid(step: StepType): boolean {
    const state = this._state();

    switch (step) {
      case 'method':
        return state.method !== null;

      case 'email':
        if (state.method === 'social') return true;
        return state.emailData !== null;

      case 'additional':
        return state.additionalData !== null;

      case 'terms':
        return (
          !!state.terms &&
          state.terms.acceptedTerms === true &&
          state.terms.acceptedPersonalData === true
        );

      default:
        return false;
    }
  }
}
