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
  selector: 'app-step-additional',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './step-additional.component.html',
  styleUrls: ['./step-additional.component.scss'],
})
export class StepAdditionalComponent {
  @Output() continue = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();

  readonly genders = ['male', 'female', 'other'];

  form = this.fb.nonNullable.group({
    addressCountry: ['', Validators.required],
    city: ['', Validators.required],
    street: ['', Validators.required],
    birthDate: ['', Validators.required],
    gender: ['', Validators.required],

    guardianName: [''],
    guardianEmail: [''],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly store: RegistrationStorageService
  ) {
    const saved = this.store.state().additionalData;

    if (saved) {
      this.form.patchValue({
        addressCountry: saved.address.country,
        city: saved.address.city,
        street: saved.address.street,
        birthDate: saved.birthDate,
        gender: saved.gender,
        guardianName: saved.guardian?.name ?? '',
        guardianEmail: saved.guardian?.email ?? '',
      });
    }

    this.form.controls.birthDate.valueChanges.subscribe(() => {
      this.updateGuardianValidators();
    });

    this.form.valueChanges.subscribe(() => {
      if (this.form.invalid) return;

      this.store.setAdditionalData({
        address: {
          country: this.form.value.addressCountry!,
          city: this.form.value.city!,
          street: this.form.value.street!,
        },
        birthDate: this.form.value.birthDate!,
        gender: this.form.value.gender!,
        guardian: this.isUnderage()
          ? {
              name: this.form.value.guardianName!,
              email: this.form.value.guardianEmail!,
            }
          : undefined,
      });
    });
  }

  isUnderage(): boolean {
    const value = this.form.controls.birthDate.value;
    if (!value) return false;

    const birth = new Date(value);
    const age =
      new Date().getFullYear() - birth.getFullYear();

    return age < 18;
  }

  private updateGuardianValidators(): void {
    if (this.isUnderage()) {
      this.form.controls.guardianName.setValidators([
        Validators.required,
        Validators.minLength(2),
        Validators.pattern(/^[a-zA-Z\s]+$/),
      ]);
      this.form.controls.guardianEmail.setValidators([
        Validators.required,
        Validators.email,
      ]);
    } else {
      this.form.controls.guardianName.clearValidators();
      this.form.controls.guardianEmail.clearValidators();
    }

    this.form.controls.guardianName.updateValueAndValidity();
    this.form.controls.guardianEmail.updateValueAndValidity();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.continue.emit();
  }
}
