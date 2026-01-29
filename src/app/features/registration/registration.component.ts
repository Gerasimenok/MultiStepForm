import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StepMethodComponent } from './steps/step-method.component';
import { StepEmailComponent } from './steps/step-email.component';
import { StepAdditionalComponent } from './steps/step-additional.component';
import { StepTermsComponent } from './steps/step-terms.component';

import {
  RegistrationStorageService,
  RegistrationState,
} from '../../core/services/registration-storage.service';

import {
  RegistrationStepConfig,
  StepType,
  getRegistrationSteps,
} from './registration-steps.config';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [
    CommonModule,
    StepMethodComponent,
    StepEmailComponent,
    StepAdditionalComponent,
    StepTermsComponent,
  ],
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.scss'],
})
export class RegistrationComponent {
  readonly state = computed<RegistrationState>(() =>
    this.store.state()
  );

  readonly steps = computed<RegistrationStepConfig[]>(() =>
    getRegistrationSteps(this.state())
  );

  readonly currentIndex = signal(0);

  readonly currentStep = computed<RegistrationStepConfig>(() => {
    const steps = this.steps();
    return steps[this.currentIndex()] ?? steps[0];
  });

  constructor(
    private readonly store: RegistrationStorageService
  ) {
    this.syncIndexWithState();
  }

  next(): void {
    const nextIndex = this.currentIndex() + 1;

    if (this.canAccessIndex(nextIndex)) {
      this.currentIndex.set(nextIndex);
    }
  }

  back(): void {
    this.currentIndex.update(i => Math.max(0, i - 1));
  }

  goTo(index: number): void {
    if (this.canAccessIndex(index)) {
      this.currentIndex.set(index);
    }
  }

  canAccessIndex(index: number): boolean {
    const steps = this.steps();
    if (!steps[index]) return false;

    for (let i = 0; i < index; i++) {
      if (!steps[i].isValid(this.state())) {
        return false;
      }
    }

    return true;
  }

  onMethodSelected(method: 'email' | 'social'): void {
    this.store.setMethod(method);

    if (method === 'social') {
      this.store.fillMockSocialData();
    }

    this.syncIndexWithState();
  }

  resetRegistration(): void {
    this.store.reset();
    this.currentIndex.set(0);
  }

  private syncIndexWithState(): void {
    const steps = this.steps();

    for (let i = 0; i < steps.length; i++) {
      if (!this.canAccessIndex(i)) {
        this.currentIndex.set(Math.max(0, i - 1));
        return;
      }
    }

    this.currentIndex.set(
      Math.min(this.currentIndex(), steps.length - 1)
    );
  }

  isActive(step: RegistrationStepConfig): boolean {
    return step.id === this.currentStep().id;
  }

  isDisabled(index: number): boolean {
    return !this.canAccessIndex(index);
  }

  trackById(_: number, step: RegistrationStepConfig): StepType {
    return step.id;
  }
}
