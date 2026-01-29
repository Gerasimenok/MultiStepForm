import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-step-method',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-method.component.html',
  styleUrls: ['./step-method.component.scss'],
})
export class StepMethodComponent {
  @Output() selectEmail = new EventEmitter<void>();
  @Output() selectSocial = new EventEmitter<void>();

  email() {
    this.selectEmail.emit();
  }

  social() {
    this.selectSocial.emit();
  }
}
