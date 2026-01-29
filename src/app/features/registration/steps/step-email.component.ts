import {
  Component,
  EventEmitter,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { RegistrationStorageService } from '../../../core/services/registration-storage.service';

@Component({
  selector: 'app-step-email',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './step-email.component.html',
  styleUrls: ['./step-email.component.scss'],
})
export class StepEmailComponent {
  @Output() continue = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();

  readonly countries = ['USA', 'Germany', 'France', 'Belarus', 'Russia', 'Poland'];

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern(/^[a-zA-Z\s]+$/),
      ],
    ],
    country: ['', Validators.required],
    phoneCountryCode: [''],
    phoneNumber: [''],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly store: RegistrationStorageService
  ) {
    const saved = this.store.state().emailData;

    if (saved) {
      this.form.patchValue({
        email: saved.email,
        name: saved.name,
        country: saved.country,
        phoneCountryCode: saved.phone?.countryCode ?? '',
        phoneNumber: saved.phone?.number ?? '',
      });
    }

    this.form.valueChanges.subscribe(() => {
      if (this.form.invalid) return;

      const raw = this.form.getRawValue();

      this.store.setEmailData({
        email: raw.email,
        name: raw.name,
        country: raw.country,
        phone:
          raw.phoneCountryCode && raw.phoneNumber
            ? {
                countryCode: raw.phoneCountryCode,
                number: raw.phoneNumber,
              }
            : undefined,
      });
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.continue.emit();
  }
}
