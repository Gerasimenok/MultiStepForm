import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { RegistrationStorageService } from '../../../core/services/registration-storage.service';

@Component({
  selector: 'app-step-terms',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './step-terms.component.html',
  styleUrls: ['./step-terms.component.scss'],
})
export class StepTermsComponent {
  @Output() back = new EventEmitter<void>();

  completed = false;

  form = this.fb.nonNullable.group({
    acceptedTerms: [false, Validators.requiredTrue],
    acceptedPersonalData: [false, Validators.requiredTrue],
    newsletter: [false],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly store: RegistrationStorageService
  ) {
    const saved = this.store.state().terms;
    if (saved) {
      this.form.patchValue(saved);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.store.setTerms({
      acceptedTerms: this.form.controls.acceptedTerms.value,
      acceptedPersonalData:
        this.form.controls.acceptedPersonalData.value,
      newsletter: this.form.controls.newsletter.value,
    });

    this.completed = true;
  }
}
